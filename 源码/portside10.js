// 双莓岛 · 港湾步街.  Independent infill between the existing avenues and the shore.
// After roads9.js, before physics.js.  No mutations to nearby venues or routes.
const Portside10=(()=>{
 'use strict';
 const saved=frame.clone();setFrame();
 const {group,model,hash,lerp:L,smooth:S,luminous:lit}=R8;
 const {pearl,ash,iron,teal,sea,brass,ink,chalk,sand,walnut,bronze,lowE,tile,linen,plain,stone,shape,rim,round,spin,letters}=Finish10;
 const shell=group('中央港 · 五处街坊'),F=1.84,wood=0xb29372,dark=0x543e36,green=0x2f6254,coral=0xb96d5b,led=0xffdea0,mint=0x85aa9b,rose=0xcc9b8e,twins=[-1,1];
 const sites=[],lod=[],actions=[],animate=[],hosts=[],volumes=[],doors=[],targets={};
 const palette=[green,coral,sea,wood,0x597564,0xae884f];
 function site(id,title,x,z,floors,h,d0=0){
   const g=group(title,shell,x,F,z);
   const near=group(title+' · 建筑',g),far=group(title+' · 天际线',g),outer=model(near),low=model(far,false);
   const levels=floors.map((_,i)=>i*h+(i?d0:0));
   const b={id,title,x,z,floors,levels,near,far,outer,low,details:[]};
   sites.push(b);return b
 }
 function detail(b,i,r=29){
   const g=group(b.title+' · '+(i+1)+'F',b.near);
   lod.push({g,x:b.x,z:b.z,y:F+b.levels[i],r});
   let m=model(g,false);b.details.push(m);return m
 }
 function body(b,x,z,w,d,bot,top,k='portFurn',angle=0){
   let v=[b.x+x,b.z+z,w,d,angle/rad,F+bot,F+top,k];
   block(...v);volumes.push(v)
 }
 function segment(b,a,d,y,h,k='portGlass'){
   let dx=d[0]-a[0],dz=d[1]-a[1];body(b,(a[0]+d[0])*.5,(a[1]+d[1])*.5,.089,hypot(dx,dz)+.025,y,y+h,k,Math.atan2(dx,dz))
 }
 function spot(b,i,x,z,label,fn,r=1.96,w=.66){
   const y=F+b.levels[i],u=x+b.x,v=z+b.z;
   const a=R8.action(u,y,v,r,label,fn,()=>abs(P.x-u)<=r&&abs(P.y-y)<1.19,w);
   actions.push(a);return a
 }
 // Every register uses the finished floor, including the raised cinema mezzanine.
 // Rotate the customer's lateral offset into the same frame as the merchandise.
 function counter(b,i,id,name,x,z,a,h,keys,spacing,scale=1,reach=1.49,range=1.61){
   const store='harborDesk'+id,c=cos(a),s=sin(a);
   const goods=keys.map((key,j)=>({key,x:(j-(keys.length-1)/2)*spacing,y:h,z:-.035,scale,tagZ:.366}));
   partial9.shopfront?.register({id:store,name,x:b.x+x,y:F+b.levels[i],z:b.z+z,a,goods});
   const browse=()=>{
     const u=(P.x-b.x-x)*c-(P.z-b.z-z)*s;
     const closest=goods.reduce((v,p)=>abs(p.x-u)+.0001<abs(v.x-u)?p:v);
     partial9.shopfront?.browse(store,closest.key)
   };
   if(goods.length>4){
     // Use short, abutting pickup zones. The end slots face the lift and
     // the service terminal, both of which retain their own approaches.
     for(const item of goods)spot(b,i,x+s*reach+c*item.x,z+c*reach-s*item.x,
        name+' · 挑选实物',browse,1.264,.8)
   }else spot(b,i,x+s*reach,z+c*reach,name+' · 挑选实物',browse,range)
 }
 function service(b,i,x,z,id,label){
   spot(b,i,x,z,label,()=>Life9.open('service',id),1.19,.6)
 }
 function pin(b,i,x,z,yaw,desc){
   const p={x:x+b.x,y:F+b.levels[i],z:z+b.z,yaw,pitch:-.044};
   Trips.point(b.id,b.title,p.x,p.y,p.z,yaw,p.pitch,desc,2.86);targets[b.id]=p
 }
 function door(b,x,z,dx,dz){
   doors.push({id:b.id,x:b.x+x,z:b.z+z,dx,dz})
 }
 function host(b,x,z,yaw){
   hosts.push({b,x,z,yaw});body(b,x,z,.44,.42,0,1.69,'clerk')
 }
 function next(b,i,x,z,yaw){
   const y=F+b.levels[i],p=safeSite(b.x+x,b.z+z,y,false,1.32,state.peer);
   if(!p||abs(p.y-y)>.14){toast('出口有人，请稍候。');return false}
   if(Trips.active)Trips.leave(true);
   if(state.modal)closeSheet();clearKeys();state.ride=null;state.nav='';
   place(p.x,p.z,yaw,-.073,p.y);miniTime=-1000;optics.reset();return true
 }
 function lift(b){
   Trips.pick(b.title+' · 电梯','选层到达。每层返回同一部电梯即可下楼。',b.floors.map((name,i)=>{
     let current=abs(P.y-F-b.levels[i])<1.44;
     return [(i+1)+'F　'+name,current?'本层':'前往此层',()=>{
       const p=b.exit;
       return Lift10.ride({id:b.id,title:b.title,levels:b.levels.map(h=>F+h),to:i+1,
        x:b.x+p[0],z:b.z+p[1],yaw:p[2],pitch:-.073,depth:1.393,half:1.068,clearance:11})
     },current]
   }))
 }
 // Local outward normal (sin a, cos a) determines both portal and landing.
 function shaft(b,x,z,a,w=2.6,d=1.56){
   const m=b.outer,c=cos(a),s=sin(a),pt=(u,v)=>[x+c*u+s*v,z-s*u+c*v],ex=pt(0,d/2+1.393);
   b.exit=[...ex,Math.atan2(s,-c)];
   const ht=b.levels.at(-1)+3.16;
   round(m,x,0,z,abs(c)*w+abs(s)*d,abs(c)*d+abs(s)*w,ht,.32,0x365454,stone);
   body(b,x,z,w,d,0,ht,'portLift',a);
   const panel=(u,y,v,width,h,t,col,mat)=>{
     let [xx,zz]=pt(u,d/2+v);m.panel(xx,y,zz,width,h,t,col,mat,0,[0,a,0])
   };
   for(let [i,y] of b.levels.entries()){
     for(let j of twins){
       panel(.398*j,y+1.119,.031,.779,2.24,.073,0x968979,bronze);
       panel(.834*j,y+1.144,.089,.066,2.31,.119,brass,bronze);
       panel(.804*j,y+1.143,.153,.023,2.27,.018,led,lit);
       panel(.982*j,y+1.112,.029,.084,.339,.056,iron,bronze);
       panel(.982*j,y+1.123,.071,.043,.047,.019,chalk,lit)
     }
     panel(0,y+2.311,.044,1.811,.127,.139,brass,bronze);
     let [xx,zz]=pt(0,d/2+.057);
     letters(b.near,xx,y+2.676,zz,(i+1)+' F','L I F T',1.62,a);
     spot(b,i,ex[0],ex[1],b.title+' · 电梯',()=>lift(b),1.612,.91)
   }
 }
 const mix=(a,b,k)=>[L(a[0],b[0],k),L(a[1],b[1],k)];
 const Vp=(u,y)=>[u[0],y,u[1]];
 function each(p,fn){for(let i=0;i<p.length;i++)fn(p[i],p[(i+1)%p.length],i)}
 // All exposed corners of upper decks are clipped to the actual curved plan.
 function slab(b,cx,cz,w,d,y,r,top=pearl){
   const m=b.outer;r=min(w*.483,d*.483,r);
   round(m,cx,y-.363,cz,w,d,.362,r,top,tile,7);
   rim(m,shape(cx,cz,w+.054,d+.054,r+.027,7),null,y-.293,.081,brass,bronze);
   rim(m,shape(cx,cz,w+.021,d+.021,r+.011,7),null,y-.333,.034,led,lit);
   round(b.low,cx,y-.398,cz,w,d,.398,r,top,plain,3);
   body(b,cx,cz,w,d-r*2,y-.37,y,'slab');
   let N=r>2.5?8:4;
   for(let s of twins)for(let j=0;j<N;j++){
     const span=w-2*r+2*Math.sqrt(r*r-((j+.47)*r/N)**2);
     body(b,cx,cz+s*(d/2-r+(j+.5)*r/N),span,r/N+.007,y-.37,y,'slab')
   }
 }
 function guard(b,p,y,skip=()=>false){
   const m=b.outer;
   each(p,(a,d,i)=>{
     if(skip(i,a,d))return;
     segment(b,a,d,y-.071,2.03,'portRail');
     m.face(Vp(a,y+.071),Vp(a,y+1.109),Vp(d,y+1.109),Vp(d,y+.071),0x9ab6bb,lowE);
     m.pole(Vp(a,y+1.106),Vp(d,y+1.106),.035,brass,bronze,6);
     m.pole(Vp(a,y+.063),Vp(d,y+.063),.045,iron,bronze,4);
     let n=Math.ceil(hypot(d[0]-a[0],d[1]-a[1])/2.051);
     for(let j=0;j<n;j++){let u=mix(a,d,j/n);m.pole(Vp(u,y+.052),Vp(u,y+1.109),.021,brass,bronze,4)}
   })
 }
 // Opaque ends, jambs and glazing derive from a single list of wall intervals.
 // Endpoints on sides S/E/N/W are specified in the local floor plan.
 function skin(b,cx,cz,w,d,y,h,r,open=[],tint=0xa6c6cb,solid=[],sill=0){
   const m=b.outer,p=shape(cx,cz,w,d,r,5);
   let walls={5:'S',11:'W',17:'N',23:'E'};
   each(p,(a,e,j)=>{
     let side=walls[j],axis=side==='W'||side==='E'?1:0;
     const cinema=b.id==='portFilm',sport=b.id==='portMotion',post=b.id==='portPost',greenhouse=b.id==='portBloom';
     const opaque=side&&solid.includes(side)||cinema&&(side==='W'||side==='S'&&y>0)||sport&&side==='W'||post&&side==='W';
     const upper=y>.5;
     const tintWall=cinema?0xd7c4a4:sport?0xe5ddd0:post?0xe4d6be:0x55786b;
     const stonework=greenhouse?green:sport?0x345c5e:post?0x815347:0x64554a;
     function run(l,t,Y,H,physical=true){
       if(t<=l+.0001||H<=0)return;
       const f=mix(a,e,l),g=mix(a,e,t),width=hypot(f[0]-g[0],f[1]-g[1]);
       if(physical)segment(b,f,g,Y,H);
       const N=Math.ceil(width/(sport?2.342:2.566));
       const glazed=side&&(!upper||side==='S'||greenhouse);
       const end=(A,B,y0,h,c,mat)=>m.face(Vp(A,y0),Vp(A,y0+h),Vp(B,y0+h),Vp(B,y0),c,mat);
       function edge(A,B,y0,r,c,mat){m.pole(Vp(A,y0),Vp(B,y0),r,c,mat,4)}
       const floor=upper?Math.round(y/4.4):0;
       for(let k=0;k<N;k++){
         let u=mix(f,g,k/N),v=mix(f,g,(k+1)/N);
         const closed=opaque||!side&&!greenhouse&&((j+1)%6===0||cinema&&upper||post)||
           !greenhouse&&upper&&(side==='E'&&!sport||side==='N'&&(k+floor)%3===0)||
           !upper&&cinema&&side==='N'&&u[0]>5||
           !greenhouse&&!upper&&side==='E'&&k%2===1;
         if(closed||H<.92){
           end(u,v,Y,H,tintWall,stone);
           if(H>.94){
             edge(u,v,Y+.312,.033,stonework,bronze);
             edge(u,v,Y+H-.58,.026,brass,bronze)
           }
         }else{
           const bottom=greenhouse?.496:glazed?(upper?.877:.662):1.073;
           const top=H-(greenhouse?.628:upper?1.087:1.172);
           const span=top-bottom;
           if(span<.407){end(u,v,Y,H,tintWall,stone);continue}
           end(u,v,Y,bottom,tintWall,stone);
           end(u,v,Y+bottom,span,tint,lowE);
           end(u,v,Y+top,H-top,greenhouse?stonework:tintWall,stone);
           edge(u,v,Y+bottom,.059,brass,bronze);
           edge(u,v,Y+top,.052,stonework,walnut);
           if(upper&&!greenhouse)edge(u,v,Y+top+.126,.02,led,lit);
           if(side&&span>2.62)edge(u,v,Y+top-.481,.027,brass,bronze)
         }
         m.panel(u[0],Y+H*.5,u[1],.091,H,.092,closed?stonework:brass,closed?walnut:bronze)
       }
       if(side&&sill>0)m.pole(Vp(f,Y+sill),Vp(g,Y+sill),.029,brass,bronze,5)
     }
     const gate=side&&open.find(o=>o[0]===side);
     if(!gate){run(0,1,y,h);return}
     const t=(gate[1]-a[axis])/(e[axis]-a[axis]),q=gate[2]*.5/abs(e[axis]-a[axis]),top=min(b.id==='portFilm'?2.954:2.718,h-.08);
     if(t-q<-.001||t+q>1.001)throw Error('港湾门宽 '+b.id+' '+side);
     run(0,t-q,y,h);run(t+q,1,y,h);run(t-q,t+q,y+top,h-top);
     for(let k of twins){
       const u=mix(a,e,t+q*k);
       m.panel(u[0],y+top*.5,u[1],.169,top,.169,iron,bronze);
       m.panel(u[0],y+top*.5,u[1],axis===0?.029:.18,top-.107,axis===0?.18:.029,led,lit)
     }
     m.pole(Vp(mix(a,e,t-q),y+top),Vp(mix(a,e,t+q),y+top),.102,brass,bronze,6)
   });
   round(b.low,cx,y,cz,w,d,h-.408,r,0x486566,plain,3);
   const tw=shape(cx,cz,w+.051,d+.051,r,3);
   rim(b.low,tw,null,y+h*.816,.11,0xe8c191,plain);
   for(let z of [-1,1])for(let k=-4;k<=4;k++){
     let x=cx+(w*.5-r)*k/4;
     b.low.panel(x,y+h*.454,cz+z*d*.501,.145,h-.379,.187,0xd6c4aa,plain)
   }
 }
 function way(b,x,z,w,d,y=1.719){
   round(b.outer,x,y-F-.101,z,w,d,.101,.211,0xd8c9ae,tile,3);
   body(b,x,z,w,d,y-F-.107,y-F,'slab')
 }
 function boxbed(b,x,y,z,w,d,planting=true){
   let m=b.outer;
   round(m,x,y,z,w,d,.396,.306,pearl,stone);
   round(m,x,y+.394,z,w-.106,d-.106,.042,.26,0x4d5837,plain);
   rim(m,shape(x,z,w+.017,d+.016,.298),null,y+.075,.022,led,lit);
   body(b,x,z,w,d,y,y+.448,'garden');
   let N=Math.ceil(max(w,d)/.807);
   for(let k=0;k<N;k++){
     let u=x+(w>d?w-.58:0)*((k+.5)/N-.5),v=z+(d>=w?d-.58:0)*((k+.5)/N-.5);
     if(planting)nursery.fern(b.x+u,F+y+.421,b.z+v,.795+.274*hash(k,x|0),k*2.14,k%4);
     for(let i=0;i<7;i++){
       let a=i*2.399,t=.241+.172*hash(i,k),h=.246+.313*hash(k+7,i);
       const p=(l,s)=>[u+cos(a)*l*t-s*sin(a)*.113,y+.426+h*l+.136*sin(PI*l),v+sin(a)*l*t+s*cos(a)*.113];
       for(let s of twins)m.face(p(0,0),p(.547,s),p(1,0),p(.549,0),i%3?0x47754a:0x75934e,plain)
     }
   }
 }
 function plantPot(b,x,y,z,r=.429){
   nursery.pot(b.x+x,F+y,b.z+z,r,hash(x|0,z|0)>.52?'fig':'palm');
   body(b,x,z,1.573*r,1.573*r,y,y+r*1.69,'garden')
 }
 function desk(b,x,y,z,w,c=green){
   let m=b.outer;
   round(m,x,y,z,w,.862,.943,.311,c,walnut);
   round(m,x,y+.913,z,w+.117,.945,.091,.388,pearl,stone);
   rim(m,shape(x,z,w+.014,.878,.32),null,y+.117,.029,led,lit);
   m.panel(x,y+.514,z-.427,w*.757,.041,.031,brass,bronze);
   body(b,x,z,w+.11,.966,y,y+1.018,'counter')
 }
 function pendant(m,x,y,z,len,r=.307){
   m.disc(x,y-len*.5,z,.012,len,brass,bronze,5);
   spin(m,x,y-len,z,[[.012,.083],[r*.58,.034],[r,-.053],[r*1.021,-.119]],brass,bronze,17);
   m.disc(x,y-len-.133,z,r,.04,led,lit,18)
 }
 function sofa(b,m,x,y,z,w,c,face=1){
   round(m,x,y,z,w,.922,.331,.348,wood,walnut,4);
   round(m,x,y+.321,z,w-.019,.929,.175,.351,c,linen,4);
   round(m,x,y+.449,z-face*.352,w,.246,.45,.117,c,linen,4);
   for(let s of twins){
     round(m,x+s*(w/2-.124),y+.41,z,.23,.91,.269,.11,c,linen,3);
     m.panel(x+s*(w*.5-.461),y+.671,z-face*.111,.487,.421,.156,s>0?sand:mint,linen,.058,[-face*.22,0,-.114*s])
   }
   rim(m,shape(x,z,w+.006,.93,.355,4),null,y+.203,.024,led,lit);
   body(b,x,z,w,.988,y,y+.904,'seat')
 }
 function coffee(m,x,y,z){
   m.disc(x,y+.01,z,.142,.018,pearl,plain,14);
   spin(m,x,y+.019,z,[[.044,0],[.081,.067],[.084,.109],[.075,.109]],pearl,plain,14);
   m.disc(x,y+.119,z,.076,.003,dark,plain,16);m.hoop(x+.085,y+.092,z,.032,.008,pearl,plain,'z',9)
 }
 function cafe(b,m,x,y,z,c,side=false,sale=false){
   const X=x,Z=z;
   if(side){m.parent.position.set(x,0,z);m.parent.rotation.y=PI/2;x=0;z=0}
   m.disc(x,y+.038,z,.31,.069,brass,bronze,13);
   m.disc(x,y+.359,z,.052,.653,iron,bronze,8);
   m.disc(x,y+.699,z,.649,.067,brass,bronze,22);
   m.disc(x,y+.739,z,.632,.028,pearl,tile,22);
   for(let s of twins){
     let u=x+s*.994;
     m.disc(u,y+.216,z,.056,.417,brass,bronze,7);m.disc(u,y+.042,z,.251,.077,brass,bronze,12);
     m.disc(u,y+.436,z,.361,.118,c,linen,19);
     const P=(a,h)=>[u+s*.365*cos(a),y+h,z+.37*sin(a)];
     for(let j=-5;j<5;j++){
       let a=j*.273;
       m.face(P(a,.419),P(a+.273,.419),P(a+.273,.887),P(a,.887),c,linen);
       m.pole(P(a,.891),P(a+.273,.891),.017,brass,bronze,4)
     }
     if(sale)continue;
     coffee(m,x+s*.374,y+.758,z+.097);
     m.panel(x+s*.318,y+.767,z-.199,.206,.027,.125,sand,linen)
   }
   if(!sale){
     m.disc(x,y+.909,z,.013,.319,brass,bronze,6);
     spin(m,x,y+1.01,z,[[.113,0],[.071,.13],[.003,.142]],led,lit,16);
   }else{
     m.hoop(x,y+.752,z,.589,.008,brass,bronze,'y',22)
   }
   body(b,X,Z,side?1.274:2.751,side?2.751:1.099,y,y+.88,'seat')
 }
 // Sales tables have the same seats and legs as the lounge tables. The old
 // coffee cups, napkins and central lamp are omitted from their stone tops.
 function tasting(b,m,i,x,z,c,id,name,pair,side=false){
   cafe(b,m,x,b.levels[i],z,c,side,true);
   counter(b,i,id,name,x,z,side?-PI/2:0,.753,pair,.503,.713,side?1.372:1.49,1.426)
 }
 function rest(b,i,x,z,yaw,pitch,label){
   const q={kind:'rest9',title:label,pad:true,buttons:[['KeyE','离开',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(label)]]};
   q.tick=(dt,u)=>{q.pan=clamp(q.pan+u.h*dt,-PI,PI);q.tilt=clamp(q.tilt+u.v*dt,-1,1);Trips.status(label,'拖动环顾 · 空格拍照 · E 离开')};
   q.lens=()=>Trips.camera(b.x+x,F+b.levels[i]+1.31,b.z+z,yaw+q.pan,pitch+q.tilt,58);palm45?.review(b,i,q);Trips.begin(q)
 }
 // Silent 32-second miniature, drawn locally on the screen's own material.
 // Day to dusk to moonrise. No recording, audio, external footage or requests.
 function lanternFilm(){
   const canvas=document.createElement('canvas');canvas.width=832;canvas.height=416;
   const g=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
   map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
   const tone=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(L(v,b[i],t))).join(',')+')';
   function ellipse(x,y,w,h,c,a=0){
     g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()
   }
   function paint(t){
     t=(t%32+32)%32;
     const k=.5-.5*cos(t*TAU/32),orange=sin(t*PI/16)**2;
     let sky=g.createLinearGradient(0,0,0,256),ocean=g.createLinearGradient(0,209,0,416);
     sky.addColorStop(0,tone([94,164,188],[19,32,62],k));
     sky.addColorStop(1,tone([246,221-69*orange,181-94*orange],[94,95,146],k));
     ocean.addColorStop(0,tone([91,181,181],[53,86,123],k));ocean.addColorStop(1,tone([12,83,92],[14,32,66],k));
     g.fillStyle=sky;g.fillRect(0,0,832,416);
     g.globalAlpha=k;
     for(let i=0;i<89;i++)ellipse(833*hash(i,78),193*hash(i,262),1+.69*sin(t*1.2+i),1.2,'#f5efcc');
     g.globalAlpha=1;
     let x0=436+181*sin(t*TAU/32),y0=124-55*cos(t*TAU/16);
     for(let i=0;i<4;i++){
       g.globalAlpha=i===3?1:.095;
       ellipse(x0,y0,75-i*13,75-i*13,tone([255,234,166],[236,247,213],k))
     }
     g.globalAlpha=1;
     for(let i=0;i<3;i++){
       g.fillStyle=tone([122-32*i,151-17*i,143-13*i],[59-i*14,69-i*11,110-13*i],k);
       g.beginPath();g.moveTo(0,235);
       for(let j=0;j<136;j++){
         let x=j*6.22,v=sin(.007*x+i*2.3)+.32*cos(x*.016+i)+.08*sin(.086*x);
         g.lineTo(x,161+i*23+v*43+22*sin(x*.002))
       }
       g.lineTo(832,238);g.closePath();g.fill()
     }
     g.fillStyle=ocean;g.fillRect(0,217,832,199);
     for(let i=0;i<164;i++){
       let y=219+199*hash(i,217),x=hash(i,893)*832+7*sin(i+t*2),l=9+29*hash(i,2);
       ellipse(x,y,l,.47+.45*sin(i+t),'rgba(206,243,233,.31)');
       if(i<44)ellipse(x0+(hash(i,81)-.5)*(y-209)*1.35+7*cos(t*3+i),y,l*.82,1.151,'rgba(255,221,164,.61)')
     }
     // A single sail crosses the horizon, rolling gently against the swell.
     let x=934-t*32;
     g.save();g.translate(x,253+3*sin(x*.048));g.rotate(.051*cos(x*.048));
     g.fillStyle='#223544';g.beginPath();g.moveTo(-44,-4);g.quadraticCurveTo(-9,26,41,-7);g.closePath();g.fill();
     g.fillStyle='#fff2dc';g.beginPath();g.moveTo(-34,-9);g.lineTo(0,-86);g.quadraticCurveTo(11*sin(t*2),-52,0,-8);g.fill();
     g.fillStyle='#dc875d';g.beginPath();g.moveTo(4,-73);g.quadraticCurveTo(9,-39,37,-13);g.lineTo(4,-9);g.fill();
     g.restore();
     for(let i=0;i<5;i++){
       let u=(t*29+i*42+50)%974-76,v=113+i*17+27*sin(.35*t+.73*i),flap=7*cos(t*4+i);
       g.strokeStyle='#fbf4da';g.lineWidth=2.65;g.beginPath();g.moveTo(u-13,v+flap);
       g.quadraticCurveTo(u-4,v+flap-3,u,v+3);g.quadraticCurveTo(u+6,v+flap-4,u+13,v+flap);g.stroke()
     }
     if(t>6&&t<27){
       let q=(t-6)/21,angle=q*TAU*1.52,h=362+77*cos(angle),p=q*1040-125;
       g.save();g.translate(p,h);g.rotate(-.32*sin(angle));
       let skin=tone([31,82,92],[21,51,71],k);
       g.fillStyle=skin;g.beginPath();g.moveTo(-96,1);g.bezierCurveTo(-43,-5,25,-55,88,-24);g.quadraticCurveTo(139,8,71,22);g.quadraticCurveTo(34,38,-96,1);g.fill();
       g.beginPath();g.moveTo(-95,4);g.quadraticCurveTo(-155,-22,-134,-39);g.lineTo(-98,-14);g.lineTo(-61,-38);g.quadraticCurveTo(-66,-6,-95,4);g.fill();
       g.fillStyle='#b3d4cc';g.beginPath();g.moveTo(5,14);g.quadraticCurveTo(74,25,105,2);g.quadraticCurveTo(72,40,5,14);g.fill();
       ellipse(12,28,32,8,skin,-.72);ellipse(69,-7,4,4,'#ffdc99');g.restore();
       for(let i=0;i<24;i++)ellipse(p-40-144*hash(i,46),345+(i-12)*6+17*sin(i+t),3.8*hash(i,32),1.14,'#b5e9dc')
     }
     g.fillStyle='rgba(23,70,85,.43)';g.beginPath();g.moveTo(0,416);
     for(let j=0;j<121;j++)g.lineTo(j*7,365+17*cos(j*.16+t*1.74)+8*sin(.21*j-t));g.lineTo(832,416);g.fill();
     let title=1-S(1.1,4.21,t)+S(29.,31.91,t);
     if(title>.001){
       g.globalAlpha=title;g.textAlign='center';g.fillStyle='#fffbeb';
       g.font='600 42px "Songti SC",serif';g.fillText('鲸 过 月 湾',416,132);
       g.font='17px Georgia';g.fillText('M O O N L I T    P A S S A G E',416,161);g.globalAlpha=1
     }
     map.needsUpdate=true
   }
   paint(0);return {paint,map}
 }
 // Port-side joinery. Each construction uses the floor's near detail
 // model, while the physical clearances are retained independently.
 function screenBay103(b,q,y,x,z,d,finish){
   q.panel(x,y+.271,z,.231,.542,d,pearl,stone);
   q.panel(x,y+2.59,z,.193,.123,d,finish,walnut);
   for(const k of twins)q.panel(x,y+1.308,z+k*(d/2-.057),.17,2.617,.104,brass,bronze);
   for(let j=0;j<12;j++)q.panel(x,y+1.531,z+d*((j+.5)/12-.5),.134,2.022,.051,finish,walnut,0,[0,.337,0]);
   body(b,x,z,.244,d,y,y+2.667,'screen')
 }
 const palm45=typeof FilmHarbor45==='undefined'?null:FilmHarbor45.create({body,spot,detail,animate,F,coastPrint});
 function optical103(b,q,i,u,y){
   if(palm45)return palm45.glassRig(b,q,i,u,y);
   const x=u-5.013,z=-2.215;
   // Three vintage optics on a graduated focussing rail. Sliding the
   // front element changes the focal length of the live print viewer.
   const track=group('对焦导轨 · 镜组',q.parent,x,y+1.146,z+.136),lens=model(track,false);
   q.panel(x,y+.763,z+.112,2.718,.086,.319,iron,bronze);
   for(let j=-16;j<=16;j++)q.panel(x+j*.074,y+.812,z+.227,.012,.014,j%4?.063:.117,pearl,plain);
   for(let j of [-1,0,1]){
      const X=x+j*.815;
      q.panel(X,y+.972,z+.126,.062,.379,.109,brass,bronze);
      q.panel(X,y+1.178,z+.131,.427,.29,.187,0x243c3c,linen);
      q.panel(X+.043,y+1.322,z+.137,.193,.029,.146,0xbfa67a,bronze);
      q.disc(X-.119,y+1.35,z+.115,.039,.042,iron,bronze,10);
      const depth=.135+j*.041;
      for(let k=0;k<5;k++)lens.pole([j*.815,.039,.052+k*.03],[j*.815,.039,.084+k*.03],
        depth+.013*(k%2),k%2?0x9e7950:0x334044,bronze,12);
      lens.pole([j*.815,.039,.201],[j*.815,.039,.205],depth*.77,0x225660,lowE,15)
   }
   lens.end();
   spot(b,i,x,-.873,'光学工作室 · 试镜',()=>{
      let zoom=0;const angles=[71,45,24],names=['广角','标准','长焦'];
      const s={kind:'rest9',title:'取景练习 · 海岸画册',buttons:[
        ['KeyQ','换焦段',()=>{zoom=(zoom+1)%3;track.position.z=z+.136+zoom*.018}],
        ['Space','保存取景',()=>Trips.snapshot('棕影 · '+names[zoom])],
        ['KeyE','离开',()=>Trips.leave(true),'main']
      ]};
      s.free=()=>{track.position.z=z+.136};
      s.tick=()=>Trips.status(names[zoom]+' · '+angles[zoom]+'°','拖动调整画面，空格保存');
      s.lens=()=>Trips.camera(b.x+x,F+y+1.671,b.z+.443,s.pan,.066+s.tilt,angles[zoom]);
      Trips.begin(s)
   },1.375,.686)
 }
 function filmCraft103(b,q,i,u,y){
   if(i===4)optical103(b,q,i,u,y);
   if(palm45&&i===3)return;
   if(i===5||i===6){
      const patch=HarborStudio103.grounding(q.parent);
      patch(u+.586,y+.027,-2.796,5.257,1.69);
      patch(u+.581,y+.028,-1.218,2.752,1.48);
      patch(u-3.741,y+.029,-.585,1.958,1.411);
      patch.end();
      const X=u-1.932;
      q.panel(X,y+.302,-2.886,.581,.587,.68,0x835c3a,walnut);
      q.panel(X,y+.622,-2.886,.63,.083,.721,pearl,stone);
      for(let j of [-1,1]){
         q.panel(X,y+.336+j*.126,-2.547,.492,.218,.057,0xaa896c,walnut);
         q.panel(X,y+.341+j*.126,-2.511,.247,.027,.046,brass,bronze)
      }
      q.disc(X,y+.691,-2.849,.121,.055,iron,bronze,12);
      q.disc(X,y+.944,-2.849,.017,.489,brass,bronze,8);
      spin(q,X,y+1.279,-2.849,[[.206,-.149],[.218,-.133],[.126,.138],[.091,.141]],pearl,linen,14);
      q.disc(X,y+1.162,-2.849,.182,.023,led,lit,14);
      body(b,X,-2.886,.644,.731,y,y+1.426,'counter');
      HarborStudio103.sprig(q,u+.573,y+.446,-1.426,.669)
   }
   if(i===1){
      for(let j of twins){
         const X=u-.548+j*4.465;
         // The narrow guide rail avoids the upright framed print.
         q.panel(X,y+.743,-1.927,2.866,.064,.534,0xbb9369,walnut);
         body(b,X,-1.783,2.867,.243,y+.684,y+1.141,'display');
         counter(b,i,'BookCase'+(j+2),'影像书店 · 岛上手信',X,-1.921,0,.775,['postcard','shell'],.862,.551,1.302,1.37)
      }
   }
   if(i===5||i===6){
      const x=u+.581;
      screenBay103(b,q,y,u+3.436,-2.113,2.731,i===5?0xae9174:0x9b7f61);
      q.panel(x,y+.009,-1.547,4.374,.012,3.947,i===5?0x769992:0xa7a5a1,linen);
      for(const a of twins)q.panel(x,y+.018,-1.547+a*1.886,4.212,.008,.045,pearl,linen);
      round(q,x,y+.039,-1.218,1.677,.793,.326,.341,dark,walnut,5);
      round(q,x,y+.365,-1.218,1.843,.838,.079,.364,pearl,stone,5);
      body(b,x,-1.218,1.832,.836,y,y+.456,'table');
      coffee(q,x-.432,y+.446,-1.229);
      q.panel(x+.225,y+.468,-1.179,.447,.046,.298,teal,linen,0,[0,.17,0]);
      q.panel(x+.225,y+.492,-1.179,.414,.01,.277,pearl,plain,0,[0,.17,0]);
      for(const s of twins){
         const X=x+s*1.801;
         for(let j=0;j<6;j++)q.panel(X+s*.101*j,y+1.582,-3.585,.039,3.165,.103,wood,walnut);
      }
      q.panel(x,y+1.38,-3.555,3.763,2.771,.105,0xc5b39d,stone);
      body(b,x,-3.556,3.766,.124,y,y+2.779,'wall');
      if(!palm45?.panels(b,q,i,x,y))printPanel(q,x,y+1.944,-3.431,2.319,1.414,i*2+1)
   }else{
      for(let j of [-1,0,1]){
         if(palm45&&i===4&&j===-1)continue;
         const x=u-.548+j*4.465;
         q.panel(x,y+3.197,-2.183,3.097,.086,.324,0x8b7152,walnut);
         q.panel(x,y+3.14,-2.081,2.923,.03,.063,led,lit);
         for(const k of twins)q.pole([x+k*1.058,y+3.214,-2.197],[x+k*1.058,y+4.128,-2.197],.017,iron,bronze,6)
      }
   }
 }
 function postRoom103(b,q,i,y){
   if(i===0){
      screenBay103(b,q,y,.681,2.943,2.109,0xb0916e);
      // The mail drawers were suspended clear of the floor.
      q.panel(-3.706,.203,-4.251,6.216,.405,.282,0x77583d,walnut);
      q.panel(-3.706,3.265,-4.251,6.277,.104,.311,0xaf8a5c,walnut);
      q.panel(-3.706,3.187,-4.117,6.061,.029,.046,led,lit);
      body(b,-3.706,-4.251,6.278,.318,0,3.327,'shelf');
      const patch=HarborStudio103.grounding(q.parent);
      patch(-3.636,.012,-1.47,9.267,1.963);
      patch(3.433,.023,1.99,5.222,2.084);
      // Labelled sorting rack on the unused west wall.
      q.panel(-8.211,.416,-.576,.758,.833,3.938,0xb68e64,walnut);
      q.panel(-8.211,.879,-.576,.834,.101,4.038,pearl,stone);
      for(let j=0;j<4;j++){
         const v=-2.091+j*.998;
         for(let k=0;k<3;k++){
            q.panel(-7.833,.17+.247*k,v,.034,.219,.95,0x795638,walnut);
            q.panel(-7.791,.172+.247*k,v,.052,.033,.258,brass,bronze)
         }
         q.panel(-8.231,1.132,v,.611,.394,.798,0xa88769,linen);
         q.panel(-8.231,1.339,v,.637,.044,.832,0x8b643e,walnut);
         q.panel(-7.916,1.161,v,.022,.103,.388,pearl,plain)
      }
      body(b,-8.211,-.576,.858,4.038,0,1.378,'shelf');
      patch(-8.211,.016,-.576,1.532,5.773);patch.end();
      q.panel(-8.713,2.196,-.618,.111,1.25,2.497,0x71543e,walnut);
      q.panel(-8.627,2.201,-.618,.092,1.087,2.382,0x953f37,bronze);
      for(let k of twins)q.panel(-8.75,1.149,-.618+k*1.103,.119,2.284,.123,0x76513b,walnut);
      body(b,-8.687,-.618,.268,2.512,0,2.843,'sign');
      letters(q.parent,-8.563,2.197,-.618,'海岸邮务','POST  /  SORTING',2.21,PI/2);
      q.panel(3.422,.012,1.738,4.381,.011,2.796,0xbdab91,linen);
      for(let k of twins)q.panel(3.422,.021,1.738+k*1.317,4.218,.008,.042,pearl,linen);
      // Brushed postal scale, envelope slots and a tethered pen.
      round(q,-3.628,1.005,-1.369,.487,.394,.061,.061,ink,bronze);
      round(q,-3.628,1.067,-1.369,.424,.321,.018,.042,brass,bronze);
      for(let j=0;j<6;j++)q.panel(-3.617,1.09+j*.011,-1.373,.307,.009,.181,j%3?chalk:wood,linen,0,[0,.059*j,0]);
      for(let j=0;j<8;j++){
         const u=-2.932+j*.101;
         q.panel(u,1.092,-1.477,.071,.166,.239,j%3?0xb78d60:teal,linen);
         q.panel(u,1.12,-1.347,.041,.028,.016,pearl,plain)
      }
      q.pole([-1.053,1.022,-1.781],[-.832,1.048,-1.691],.012,green,bronze,6)
   }else{
      // Coloured brayers rest below the printing bed.
      for(let j=0;j<3;j++){
         const a=-4.04+j*1.042;
         q.pole([a,y+.071,-1.32],[a,y+.263,-1.32],.027,brass,bronze,8);
         q.pole([a-.236,y+.243,-1.314],[a+.236,y+.243,-1.314],.071,[teal,coral,brass][j],linen,12)
      }
      q.panel(2.837,y+1.413,-3.996,5.153,2.693,.105,0xd5c4ad,stone);
      for(let j=0;j<3;j++){
         const x=1.692+j*1.415;
         for(let k of twins)q.panel(x+k*.423,y+2.354,-3.713,.054,.137,.072,iron,bronze)
      }
      body(b,2.837,-3.901,5.153,.314,y,y+2.755,'display')
   }
 }

 function cinema(){
   const b=site('portFilm','棕影放映馆',-53,-338.42,['放映厅 · 鲸过月湾','影像书店 · 露台','海图画廊','暮色放映室','光学工作室','临港茶间','影像会客室','天台观景台'],4.37,1.257),m=b.outer;
   const screen=lanternFilm(),H=b.levels[1],d=9.38;
   palm45?.source(screen);
   slab(b,0,0,42.04,10.03,0,2.78);
   skin(b,0,0,41.13,d,0,H,2.32,[['N',0,4.13]],0x7da4b1,['E']);
   door(b,0,-4.69,0,-1);
   way(b,0,-5.373,5.78,1.164);
   // A proscenium is folded out of pale ceramic ribs and a dark fluted plinth.
   for(let s of twins){
     for(let j=0;j<14;j++){
       let x=2.702+j*.739,h=3.91+.768*sin(.297*j);
       m.panel(x*s,h*.5,-4.867,.104,h,.322,j%4?wood:brass,j%4?walnut:bronze,0,[0,-.21*s,0]);
       if(j%4===0)m.panel(x*s,h*.5,-5.043,.024,h,.041,led,lit)
     }
     plantPot(b,s*2.907,0,-3.317);
     for(let j=0;j<9;j++){
       let x=s*(2.61+j*1.911);
       m.panel(x,2.51,4.961,.216,5.014,.495,wood,walnut)
     }
   }
   for(let j=0;j<=45;j++){
     let a=j/45,dx=a*13.26,u=6.096+dx,h=H+.527*sin(a*PI),z=-4.927;
     m.panel(u,h*.5,z,.227,h,.593,j%5===0?brass:pearl,j%5===0?bronze:stone,0,[0,.382*sin(4*a),0]);
     if(j%6===0)m.panel(u,h*.5,z-.31,.03,h,.027,led,lit)
   }
   round(m,0,3.17,-4.757,8.796,1.257,.24,.498,brass,bronze);
   round(m,0,3.407,-4.887,7.026,.493,1.432,.183,ink,stone);
   letters(b.near,0,4.107,-5.157,b.title,'P A L M   /   C I N E M A',4.872,PI);
   // Interior projection screen with an unbroken path along both side aisles.
   const dim=0x22383e;
   round(m,18.72,0,0,2.47,8.56,5.265,.41,dim,linen);
   body(b,18.72,0,2.424,8.317,0,5.27,'screen');
   const movie=R8.printOn(b.near,screen.map,17.452,2.652,0,7.312,3.656,-PI/2,true);
   movie.material.transparent=false;movie.material.depthWrite=true;
   for(let s of twins){
     m.panel(17.442,2.633,3.746*s,.074,4.009,.037,brass,bronze);
     m.panel(17.443,2.646+1.899*s,0,.073,.042,7.54,led,lit);
     m.panel(11.17,2.527,s*4.442,12.971,5.065,.264,dim,linen);
     body(b,11.174,4.445*s,13.032,.296,0,H,'curtain');
     for(let j=0;j<44;j++){
       let x=4.78+j*.295;
       m.panel(x,2.54,s*(4.246+.09*sin(j*1.45)),.158,5.08,.158,j%6?0x682f38:0x914b43,linen,0,[0,.4,0])
     }
     m.panel(10.997,.176,s*4.108,12.95,.026,.029,led,lit)
   }
   m.panel(11.207,5.183,0,13.54,.164,8.87,dim,linen);
   m.panel(11.13,.009,0,12.84,.018,8.503,0x563337,linen);
   const q=detail(b,0,40);
   let time=0,paused=false,inside=false,cached=-1;
   function show(upstairs=false,row=1){
     const title='鲸过月湾 · 无声短片';
     time=0;inside=true;paused=false;
     const s={title,kind:'rest9',buttons:[['KeyE','离席',()=>Trips.leave(true),'main'],
       ['KeyQ',()=>paused?'继续':'暂停',()=>{paused=!paused}],['KeyC','重放',()=>{time=0;paused=false}],
       ['Space','留影',()=>Trips.snapshot(title)]],free:()=>{inside=false;paused=false}};
     s.tick=dt=>{
       if(!paused)time=(time+dt)%32;
       Trips.status((paused?'暂停　':'放映中　')+Math.floor(time)+' / 32 秒','Q 暂停 · C 重放 · 空格留影 · E 离席',time/32)
     };
     // Use the screen inside the selected room, retaining all projection controls.
     s.lens=()=>upstairs===true?Trips.camera(b.x-11.551,F+b.levels[3]+1.463,b.z+1.744,clamp(s.pan,-.45,.45),.085+clamp(s.tilt,-.22,.26),innerWidth<innerHeight?69:31):
       Trips.camera(b.x+10.342,F+1.728,b.z+.028,PI/2+clamp(s.pan,-.62,.62),.112+clamp(s.tilt,-.24,.43),innerWidth<innerHeight?84:41);
     palm45?.session(s,b,upstairs===true,row);
     Trips.begin(s)
   }
   animate.push(t=>{
     if(!inside&&(!b.near.visible||abs(P.x-b.x)>33||abs(P.z-b.z)>16||
        abs(P.y-F)>7.2&&abs(P.y-F-b.levels[3])>2.22))return;
     let frame=Math.floor((inside?time:t%32)*(inside?24:9));
     if(frame!==cached){cached=frame;screen.paint(inside?time:t%32);palm45?.spinFrame(inside?time:t%32)}
   });
   palm45?.theatre(b,q);
   for(let j=0;j<3;j++){
     let x=7.378+j*2.447;
     for(let s of twins){
       if(!palm45)for(let k=0;k<3;k++){
         let z=s*(1.089+k*.946),c=k%2?0x7d3539:0x944640;
         round(q,x,0,z,.679,.648,.31,.167,dim,linen,3);
         round(q,x,.323,z,.825,.779,.179,.15,c,linen,3);
         q.panel(x-.368,.804,z,.187,.961,.819,c,linen,.087,[0,0,.093]);
         q.panel(x-.253,1.102,z,.124,.267,.666,0xb56e54,linen,.052);
         for(let r of twins)round(q,x,.452,z+.389*r,.81,.434*.27,.164,.043,wood,walnut,3)
       }
       body(b,x,s*2.029,.997,2.819,0,1.286,'seat')
     }
     spot(b,0,x,0,'入座 · 鲸过月湾',()=>show(false,j),1.771)
   }
   letters(b.near,4.734,3.349,.004,'鲸过月湾','M O O N L I T   P A S S A G E',3.967,-PI/2);
   m.panel(4.827,3.382,0,.145,1.103,5.493,ink,stone);
   for(let j of twins)m.panel(4.79,1.473,j*3.363,.264,2.951,1.844,0x7d3539,linen);
   spot(b,0,.021,-1.625,'棕影放映馆 · 看短片',show,2.353);
   pin(b,0,0,-2.663,PI/2,'一层东厅放映原创无声短片《鲸过月湾》，北侧进门，西侧坐电梯。');
   shaft(b,-8.91,2.691,PI,2.717,1.68);
   desk(b,-4.336,0,1.651,3.707,teal);host(b,-4.43,2.843,PI);
   counter(b,0,'Cinema','影展小铺',-4.336,1.651,PI,1.004,['postcard','shell','jam','flowers'],.821,1,1.541,1.992);
   for(let j=0;j<3;j++)pendant(q,-5.41+j,5.15,1.656,2.763);
   tasting(b,q,0,-14.701,-1.462,green,'FilmTea','光影茶桌',['coffee','cake']);
   sofa(b,q,-15.522,0,2.358,4.428,coral,-1);
   service(b,0,-14.701,-2.967,'cafe','光影茶桌 · 手冲体验');
   plantPot(b,-18.58,0,1.477,.481);
   slab(b,0,0,42.04,10.007,H,2.81);
   // Screen garden. The extra door in the east wall opens directly onto this deck.
   guard(b,shape(0,0,41.82,9.82,2.73,6),H);
   for(let j=0;j<3;j++){
     let x=3.908+j*5.734;
     boxbed(b,x,H,3.731,4.16,1.203);
     tasting(b,detail(b,1,39),1,x,-1.753,teal,'Terrace'+j,'花园茶座',[['coffee','bun'],['juice','cake'],['coffee','loaf']][j]);
     if(j===1)service(b,1,x,-3.274,'cafe','花园茶座 · 手冲体验')
   }
   for(let i=1;i<8;i++){
     let y=b.levels[i],u=-9.947-.352*i,w=21.274-.728*i,d=9.104-.139*i;
     const n=detail(b,i,30);
     if(i>=2)slab(b,u,0,w+.913,d+.677,y,2.671);
     if(i===7){
       guard(b,shape(u,0,w+.751,d+.513,2.53),y);
       boxbed(b,u-4.187,y,2.401,4.789,1.391);
       sofa(b,n,u-2.39,y,-2.144,4.43,green);
       spot(b,i,u-2.39,-.887,'棕影天台 · 看港景',()=>rest(b,i,u-2.39,-2.089,PI,-.246,'棕影天台'));
       for(let j=-6;j<=6;j++)m.panel(u+j*.776,y+3.26,-1.36,.206,.174,3.882,wood,walnut,0,[0,.128,0]);
       for(let k of twins)for(let z of [-2.846,.247])m.disc(u+k*4.458,y+1.58,z,.083,3.246,brass,bronze,7);
       body(b,u,-1.36,9.81,3.809,y+3.159,y+3.48,'roof');continue
     }
     skin(b,u,0,w,d,y,4.37,2.312,i===1?[['E',0,2.887]]:[]);
     for(let s of twins){
       for(let j=-8;j<=8;j++){
         let x=u+(w-4.692)*j/16;
         m.panel(x,y+1.975,s*(d*.5+.179),.106,3.97,.321,j%4?wood:brass,j%4?walnut:bronze,0,[0,.353*s,0]);
         if(j%4===0)b.low.panel(x,y+2.11,s*(d*.5+.153),.209,4.211,.341,wood,plain)
       }
     }
     if(!palm45||i!==3)for(let j=0;j<3;j++)pendant(n,u-4.661+j*3.692,y+3.97,0,.526);
     filmCraft103(b,n,i,u,y);
     if(palm45&&i===3)palm45.dusk(b,n,u,y,screen.map);
     if(i===5||i===6){
       sofa(b,n,u+.586,y,-2.796,3.863,i===5?coral:0x416776);
       if(i===5){
         tasting(b,n,i,u-3.741,-.585,green,'Club','临港茶间',['tea','cake']);
         service(b,i,u-3.741,-2.056,'cafe','临港茶间 · 手冲体验')
       }else{
         cafe(b,n,u-3.741,y,-.585,green);
         spot(b,i,u-3.766,1.023,'放映会客室 · 选座',()=>rest(b,i,u+.585,-2.79,PI,-.118,'影像会客室'))
       }
     }else{
       for(let j=0;j<3;j++){
         let x=u-5.013+j*4.465;
         if(palm45&&(i===3||i===4&&j===0))continue;
         if(j===1&&(i===1||i===4)){
           // The two floors taper differently. Leave a complete staff
           // aisle between the fixed sales counter and the print cabinet.
           const back=-d*.5+.361;
           desk(b,x,y,-2.215,3.208,i===1?teal:sea);
           n.panel(x,y+.056,back,2.878,.112,.197,dark,walnut);
           n.panel(x,y+.454,back-.031,2.992,.71,.151,dark,walnut);
           for(let k=-1;k<=1;k++){
              const cx=x+k*.993;
              n.panel(cx,y+.455,back+.059,.979,.697,.043,i===1?0x42605e:0x324b59,linen);
              n.panel(cx,y+.723,back+.094,.319,.016,.035,brass,bronze)
           }
           n.panel(x,y+.83,back,3.02,.071,.253,pearl,stone);
           n.panel(x,y+1.891,back-.013,3.012,2.055,.106,dark,walnut);
           for(const step of twins){
              n.panel(x+1.464*step,y+1.891,back+.047,.023,2.055,.02,brass,bronze)
           }
           printPanel(n,x,y+2.183,back+.062,2.626,1.117,i*5+j);
           n.panel(x,y+2.957,back,3.022,.079,.246,iron,bronze);
           n.panel(x,y+2.912,back+.091,2.834,.014,.039,led,lit);
           body(b,x,back,3.026,.274,y,y+2.999,'display');
           if(i===1)counter(b,i,'PhotoBooks','影像书店',x,-2.215,0,1.004,['shell','postcard','jam','flowers'],.711,.961,1.591,1.84);
           else counter(b,i,'Lens','光学工作室',x,-2.215,0,1.004,['lens'],0,1.178,1.591);
           continue
         }
         round(n,x,y,-2.215,3.01,.736,.711,.287,wood,walnut,3);
         body(b,x,-2.215,3.013,.744,y,y+2.877,'display');
         if(i===3&&j===1){
           n.panel(x,y+1.834,-2.211,3.211,2.076,.138,0x243636,linen);
           const screenUp=R8.printOn(n.parent,screen.map,x,y+1.834,-2.132,3.064,1.532,0,true);
           screenUp.material.transparent=false;screenUp.material.depthWrite=true;
           letters(n.parent,x,y+2.739,-2.13,'暮 色 放 映','D U S K   C I N E M A',1.119)
         }else if(!palm45?.bay(b,n,i,j,x,y))printPanel(n,x,y+1.83,-2.209,2.938,2.122,i*5+j)
       }
       if(i===2||i===3)spot(b,i,u-1.281,-.386,i===2?'海图 · 收藏画面':'暮色放映 · 观看',
         ()=>i===3?show(true):rest(b,i,u-.561,1.46,0,.139,'海图画廊'))
     }
     plantPot(b,u+w*.5-1.478,y,-2.024,.382)
   }
 }
 // A shared risograph rack. Every print uses its own frame and lens angle.
 const prints=new Map();
 function coastPrint(i){
   i%=12;
   if(prints.has(i))return prints.get(i);
   const map=HarborStudio103.portrait(i+4,'棕影 · 海岸画集 '+(i+1),512,352);
   prints.set(i,map);return map
 }
 function printPanel(q,x,y,z,w,h,i,angle=0){
   q.panel(x,y,z,w+.123,h+.124,.119,brass,bronze,0,[0,angle,0]);
   q.panel(x-.103*sin(angle),y,z-.103*cos(angle),w+.087,h+.091,.094,0x6d5944,walnut,0,[0,angle,0]);
   R8.printOn(q.parent,coastPrint(i),x+.064*sin(angle),y,z+.064*cos(angle),w,h,angle,false)
 }
 function travelClub(){
   const b=site('portPost','海风邮社',-80.8,-293.03,['邮局 · 旅行手记','海岸印刷工坊','棕榈顶座'],4.286),m=b.outer;
   for(let i=0;i<3;i++){
     const y=b.levels[i],w=19.16-i*1.08,d=9.837-i*.49,r=1.624+.261*i,q=detail(b,i);
     slab(b,0,0,w,d,y,r,i?pearl:sand);
     if(i===2){
       guard(b,shape(0,0,w-.181,d-.144,r,6),y);
       cafe(b,q,-4.306,y,.342,coral);
       tasting(b,q,i,.171,.334,green,'PostCafe','邮社露台',['coffee','tea']);
       service(b,i,-4.306,1.878,'cafe','邮社露台 · 手冲体验');
       boxbed(b,4.411,y,2.524,4.469,1.123);
       for(let k=-11;k<=11;k++){
         let u=-2.01+k*.443,h=y+2.937+.492*sin(k*.268);
         m.panel(u,h,0,.19,.148,6.12,wood,walnut,0,[0,0,.289*cos(k*.268)])
       }
       for(let k of twins)for(let z of [-2.654,2.654]){
         let x=-2.01+k*4.448,h=2.912+.512*sin(k*2.68);
         m.disc(x,y+h*.5,z,.079,h,brass,bronze,8);
         body(b,x,z,.156,.156,y,y+h,'pole')
       }
       body(b,-2.01,0,10.122,6.124,y+2.394,y+3.49,'roof');continue
     }
     postRoom103(b,q,i,y);
     skin(b,0,0,w-.739,d-.788,y,4.286,r,i?[]:[['S',0,3.599]],0xa8bdb7,['N']);
     for(let s of twins){
       for(let j=0;j<6;j++){
         let u=s*(2.371+j*.74),z=d*.5-.201;
         m.panel(u,y+1.876,z,.106,3.789,.371,j%2?coral:brass,j%2?stone:bronze,0,[0,s*.329,0]);
         if(j%3===0)m.panel(u,y+1.912,z+.199,.026,3.391,.033,led,lit)
       }
       for(let j of [-1,1])pendant(q,s*3.79+j*.981,y+3.891,0,1.221);
       plantPot(b,s*(w*.5-1.84),y,2.331,.429)
     }
     if(!i){
       round(m,0,2.941,4.293,6.497,2.268,.236,.823,wood,walnut,8);
       m.panel(0,3.52,4.562,5.963,.982,.259,0x603935,stone);
       letters(b.near,0,3.533,4.72,b.title,'P O S T    &    P R E S S',3.55);
       way(b,0,6.256,4.51,2.903);door(b,0,4.521,0,1);
       desk(b,-3.636,0,-1.47,6.252,0x914535);host(b,-3.311,-2.486,0);
       for(let k=0;k<12;k++)for(let j=0;j<5;j++){
         let x=-6.514+k*.511,h=.656+j*.572;
         q.panel(x,h,-4.231,.481,.535,.191,(k+j)%3?wood:0x875f49,walnut);
         q.panel(x,h+.06,-4.127,.164,.083,.024,sand,linen);
         q.panel(x,h-.077,-4.1,.127,.032,.052,brass,bronze)
       }
       counter(b,0,'Stamps','邮社纪念柜',-5.272,-1.47,0,1.004,['postcard','shell','flowers'],.812,1,1.514);
       printPanel(q,2.31,2.385,-4.104,3.697,2.517,9);
       sofa(b,q,3.433,0,1.99,3.768,coral,-1);
       spot(b,0,-2.437,.044,'海风邮社 · 写明信片',()=>Life9.service('post'),2.474);
       spot(b,0,3.478,.771,'旅客沙龙 · 查看旅行指南',()=>Life9.open('guide','town'));
       pin(b,0,-2.437,.667,0,'寄明信片、做一张海岸套色画，三楼露台可以喝茶。')
     }else{
       let g=group('可换版套色台',b.near),canvas=R8.printOn(g,coastPrint(1),-2.987,y+1.479,-1.693,3.161,2.174,0,false);
       q.panel(-2.987,y+1.479,-1.771,3.387,2.391,.144,wood,walnut);
       body(b,-2.987,-1.78,3.431,.42,y,y+2.691,'display');
       for(let s of twins)q.panel(-2.987+s*.971,y+.861,-1.924,.101,1.755,.123,wood,walnut);
       for(let j=0;j<3;j++)printPanel(q,1.69+j*1.415,y+1.897,-3.799,1.274,.877,j+4);
       const slide=group('海风邮社 · 套印压辊',q.parent,-2.987,y+2.784,-1.532),roll=model(slide,false);
       roll.pole([-1.82,0,0],[1.82,0,0],.086,0x42736c,bronze,20);
       for(let k of twins){
          roll.pole([1.71*k,0,0],[1.811*k,0,0],.113,brass,bronze,14);
          roll.panel(k*1.881,0,.067,.201,.191,.243,0x293c3b,bronze)
       }
       roll.end();
       let index=1,stroke=-2;
       if(palm45)palm45.press(b,q,i,slide);
       spot(b,1,-2.99,-.133,'套色工坊 · 制作海岸画',()=>{
         const session={kind:'rest9',title:'海风邮社 · 套色工坊',buttons:[
           ['KeyQ','换版',()=>{index=(index+1)%12;canvas.material.map=coastPrint(index);stroke=session.t}],
           ['Space','存进纪念册',()=>Trips.snapshot('中央港套色画 · '+(index+1))],['KeyE','离开',()=>Trips.leave(true),'main']
         ]};
         const reset=()=>{stroke=-2;slide.position.y=y+2.784;slide.rotation.x=0};
         session.enter=reset;session.free=reset;
         session.tick=()=>{
            const progress=sin(PI*clamp((session.t-stroke)/1.112,0,1))**2;
            slide.position.y=y+2.784-progress*2.284;
            slide.rotation.x=-progress*22.2;
            Trips.status('海岸版画 · '+(index+1)+' / 12','Q 切换图版 · 空格收藏 · E 离开')
         };
         session.lens=()=>Trips.camera(b.x-2.987,F+y+1.49,b.z+1.089,0,0,47);
         Trips.begin(session)
       });
       desk(b,2.027,y,1.631,3.803);
       counter(b,i,'Prints','海岸印刷工坊',2.027,1.631,0,1.004,['postcard','shell','jam','flowers'],.841,1,1.315,1.826)
     }
   }
   shaft(b,5.442,-1.846,0,2.413,1.629)
 }
 // Mall annexes. Keep the public gallery at x=-1.01 and the kitchen
 // service line behind the selling surface entirely independent.
 function shoreKitchen(b){
   const q=detail(b,0,32),y=b.levels[1],tea=detail(b,1,32);
   for(let i=0;i<3;i++){
     const z=-6.629+i*6.889,col=[0x204659,0x42685a,0x9c7457][i];
     // Folded stone wing walls and cove face the open street.
     for(let k of twins){
       const Z=z+k*2.971;
       const shorten=i===0&&k===-1?.214:0;
       q.panel(.882+shorten/2,1.758,Z,1.982-shorten,3.504,.142,pearl,stone);
       q.panel(-.127+shorten,1.733,Z,.082,3.465,.17,brass,bronze);
       body(b,.88+shorten/2,Z,2.083-shorten,.19,0,3.49,'portKitchen');
       q.panel(1.171,3.109,Z-k*.391,1.249,.109,.653,wood,walnut);
       q.panel(1.173,3.041,Z-k*.391,.996,.026,.514,led,lit)
     }
     q.panel(1.669,1.84,z,.084,3.409,5.749,col,stone);
     q.panel(1.537,.941,z-1.291,.331,.087,3.162,0xc6afa0,tile);
     q.panel(1.625,.445,z-1.291,.191,.939,3.162,wood,walnut);
     body(b,1.574,z,.367,5.798,0,2.869,'portKitchen');
     const signX=-1.253;
     for(let k of twins){
       q.panel(signX,3.542,z+k*1.932,.048,.577,.051,brass,bronze);
       q.panel(signX,2.784,z+k*.673,.109,.073,1.249,0x263433,bronze);
       q.panel(signX,2.747,z+k*.673,.08,.014,1.189,led,lit)
     }
     if(!i){
        q.panel(1.471,.997,z-1.779,.357,.036,1.169,0x809490,bronze);
        q.panel(1.466,1.022,z-1.779,.271,.023,1.061,iron,bronze);
        q.pipe([[1.56,1.012,z-1.192],[1.56,1.427,z-1.27],[1.38,1.444,z-1.359],[1.375,1.282,z-1.41]],.018,brass,bronze,6,13);
        for(let j=0;j<3;j++){
          const u=z-.337-.284*j;
          for(let n=0;n<3;n++)spin(q,1.483,.987+n*.052,u,[[.051,0],[.116,.026],[.126,.096],[.115,.107],[.021,.049]],pearl,stone,14)
        }
     }else if(i===1){
        for(let j=0;j<6;j++){
          const u=z-2.283+j*.323,c=[0xfab153,0xc67056,0x82b698][j%3];
          spin(q,1.496,.989,u,[[.083,0],[.112,.054],[.113,.303],[.039,.403],[.036,.488]],0xb4d4d4,lowE,14);
          spin(q,1.496,.989,u,[[.079,.013],[.096,.041],[.097,.271],[.001,.271]],c,plain,12);
          q.disc(1.497,1.479,u,.047,.047,brass,bronze,9);
          q.panel(1.387,1.171,u,.013,.089,.127,pearl,plain)
        }
     }else{
        for(let j=0;j<3;j++){
           const u=z-2.079+j*.584;
           q.panel(1.482,.991,u,.315,.026,.514,wood,walnut);
           for(let k=0;k<2;k++){
              const v=u+k*.215-.101;
              q.pole([1.476,1.112,v-.076],[1.476,1.112,v+.076],.096,0x73513c,walnut,13);
              q.pole([1.476,1.112,v-.078],[1.476,1.112,v+.078],.029,brass,bronze,8)
           }
        }
     }
     const Z=-5.32+6.759*i;
     // A sheltered bay per tasting table; keep the west aisle open.
     for(let k of twins){
       const p=Z+k*2.632;
       tea.panel(.896,y+.591,p,1.846,1.178,.111,0xd2c1aa,walnut);
       tea.panel(.896,y+1.511,p,1.806,.721,.049,0xb2cfda,lowE);
       tea.panel(.896,y+1.89,p,1.852,.047,.138,iron,bronze);
       body(b,.896,p,1.873,.161,y,y+1.922,'portScreen')
     }
     pendant(tea,.468,y+3.137,Z,.709,.281)
   }
   for(let s of twins){
      const X=1.569*s;
      b.outer.panel(X,y+2.916,.054,.192,.304,25.779,wood,walnut);
      b.outer.panel(X-s*.118,y+2.849,.054,.044,.044,25.631,led,lit);
      if(s<0)for(let z of [-10.14,-2.37,4.685,10.89]){
         b.outer.panel(X,y+1.416,z,.157,2.833,.157,brass,bronze);
         body(b,X,z,.167,.167,y,y+2.913,'post')
      }
   }
 }
 function bloomRooms(b){
   for(let j=0;j<3;j++){
      const q=detail(b,j,31),y=b.levels[j];
      if(j<2){
         // Back-lit banks of florist's stock. A clear crossing from the
         // west and north doors leads to the desk and the lift on the east.
         for(let s of twins){
           const X=s<0?-7.51:7.555,z=s<0?3.247:1.865;
           q.panel(X,y+1.83,z,.268,3.648,s<0?1.681:4.919,0xdad4c6,stone);
           body(b,X,z,.273,s<0?1.697:4.942,y,y+3.659,'portScreen');
           q.panel(X-s*.174,y+1.721,z,.114,3.441,1.543,wood,walnut);
           for(let k=0;k<4;k++){
              const h=y+.541+k*.776;
              q.panel(X-s*.339,h,z,.437,.071,1.592,brass,bronze);
              q.panel(X-s*.479,h-.049,z,.084,.023,1.478,led,lit);
              for(let p of [-1,0,1]){
                 const u=z+p*.431;
                 spin(q,X-s*.341,h+.042,u,[[.091,0],[.142,.052],[.133,.254],[.067,.371],[.069,.452]],p?pearl:mint,stone,12)
              }
           }
         }
         const xx=j?-5.418:3.43,zz=j?.545:2.213;
         q.panel(xx,y+.567,zz,.207,1.124,2.498,0xc3b7a3,stone);
         for(let k=-5;k<=5;k++)q.panel(xx,y+2.295,zz+.221*k,.079,2.488,.058,wood,walnut,0,[0,.396,0]);
         body(b,xx,zz,.231,2.551,y,y+3.568,'portScreen');
         q.panel(xx,y+3.548,zz,.253,.119,2.552,brass,bronze);
         const x=j?-2.682:.11,z=j?-1.223:1.14;
         for(let s of twins){
            q.panel(x+s*1.773,y+(j?3.668:2.856),z,.038,j?.536:1.982,.038,brass,bronze)
         }
         q.panel(x,y+(j?3.491:2.897),z,3.673,.218,.281,green,bronze);
         q.panel(x,y+(j?3.369:2.777),z,3.499,.043,.12,led,lit);
         if(j){
            // Real paper rolls rest horizontally on a brass spindle.
            for(let k=0;k<4;k++){
               const u=x-1.344+k*.187;
               q.pole([u,y+1.109,z-.314],[u,y+1.109,z+.294],.084,[sand,rose,teal,pearl][k],linen,14);
               for(let s of twins)q.pole([u,y+1.109,z+s*.291],[u,y+1.109,z+s*.326],.031,brass,bronze,8)
            }
         }
      }else{
         for(let s of twins){
            const X=s*4.792;
            q.panel(X,y+.588,-.013,.247,1.164,3.667,green,stone);
            body(b,X,-.013,.264,3.694,y,y+1.169,'portScreen');
            for(let k=-3;k<=3;k++)stem(q,X,y+1.168,k*.436,.336+.187*hash(k,351),k*.392,k%2?rose:pearl)
         }
      }
   }
 }

 function food(){
   const b=site('portSupper','潮巷食廊',31.147,-309,['夜市 · 鲜食','临街茶座'],4.043),m=b.outer;
   slab(b,0,0,4.34,26.914,0,1.13);
   slab(b,0,0,4.269,26.549,4.043,1.257);
   const g=group('夜市 · 灶台与菜品',b.near,0,0,0,-PI/2),q=model(g,false);
   // A free passage remains between the street portico and all three counters.
   for(let i=0;i<3;i++){
     let z=-6.629+i*6.889,c=[0x9e4e3b,0x276157,0x806453][i];
     m.panel(1.934,1.78,z,.249,3.585,6.628,c,walnut);
     body(b,1.926,z,.248,6.65,0,3.64,'wall');
     for(let j=-7;j<=7;j++)m.panel(1.737,1.894,z+.401*j,.136,3.129,.067,wood,walnut);
     round(m,.416,0,z,.733,5.572,.966,.266,c,stone);
     round(m,.416,.959,z,.862,5.722,.092,.293,pearl,tile);
     body(b,.416,z,.848,5.695,0,1.053,'counter');
     m.panel(-.033,.152,z,.025,.031,5.21,led,lit);
     for(let j=0;j<3;j++){
       let v=z+(j-1)*1.603;
       pendant(q,v,3.556,-.231,.875,.263);
     }
     // Reserve the last metre of the serving bar for table service.
     round(m,.432,1.051,z+2.064,.458,.663,.042,.087,brass,bronze,4);
     m.panel(.488,1.226,z+2.064,.081,.324,.603,ink,bronze);
     m.panel(.443,1.226,z+2.064,.018,.245,.501,green,plain);
     letters(b.near,.426,1.231,z+2.064,['套餐','手冲','茶点'][i],'SERVICE',.478,-PI/2);
     m.panel(-1.26,3.151,z,.181,.683,5.203,c,stone);
     letters(b.near,-1.36,3.132,z,['港口鲜食','果子汽水','椰香面包'][i],['H A R B O U R','I C E    B A R','B R E A D'][i],2.613,-PI/2);
     const v=['restaurant','cafe','bakery'][i];
     const keys=[['meal','fish','water','berry','milk'],['coffee','juice','cake','tea','water'],['bread','loaf','bun','jam','milk']][i];
     counter(b,0,'Market'+i,['港口鲜食','果子汽水','椰香面包'][i],.416,z-.466,-PI/2,1.051,keys,.879,1,1.428);
     service(b,0,-1.01,z+2.064,v,['海鲜套餐','手冲体验','烘焙下午茶'][i]);
     if(i===1)pin(b,0,-1.458,z,PI/2,'商场西侧夜市，鲜食、冷饮和烘焙，北端电梯去二层。')
   }
   host(b,1.312,.249,-PI/2);q.end();
   for(let j=0;j<=3;j++){
     let z=-10.079+j*6.878;
     m.panel(-1.814,1.814,z,.129,3.746,.239,brass,bronze);
     body(b,-1.814,z,.131,.239,0,3.815,'post');
     m.panel(-1.891,1.853,z,.023,3.542,.061,led,lit)
   }
   for(let j=0;j<42;j++){
     let z=-12.58+j*.613,y=7.48+.378*cos(.584*z);
     m.panel(0,y,z,4.414,.139,.397,wood,walnut,0,[-.129*sin(.584*z),0,0]);
     if(j%5===0){
       m.disc(1.566,(y+4.043)*.5,z,.07,y-4.043,brass,bronze,7);
       body(b,1.566,z,.142,.147,4,y,'post')
     }
   }
   body(b,0,0,4.466,25.352,6.981,7.895,'canopy');
   guard(b,shape(0,0,4.139,26.297,1.209),4.043);
   for(let k=0;k<3;k++){
     let z=-5.32+6.759*k,top=detail(b,1,31);
     tasting(b,top,1,.523,z,k===1?coral:green,'SupperTea'+k,'食廊茶桌',[['coffee','cake'],['juice','bun'],['tea','loaf']][k],true);
     if(k===1)service(b,1,-.849,z+2.154,'cafe','食廊茶桌 · 手冲体验');
     boxbed(b,1.429,4.043,z+1.983,.756,1.669)
   }
   shoreKitchen(b);
   shaft(b,-.514,-11.679,0,2.304,1.597);
   round(b.low,.55,0,0,2.316,26.022,3.845,.531,green,plain,3);
   round(b.low,0,7.383,0,4.42,25.661,.186,.631,wood,plain,3);
   for(let z of [-6.629,.26,7.149])door(b,-2.143,z,-1,0)
 }
 // A reflex drill with a physical dial, marked target and a six-stroke score.
 function balance(b,q,i,x,z){
   const y=b.levels[i],axis=group('浪峰 · 训练指针',q.parent,x,y+1.957,z+.077);
   const cursor=model(axis,false);
   round(q,x,y,z,3.02,.63,.166,.253,brass,bronze);
   q.panel(x,y+1.787,z,2.891,3.217,.124,ink,stone,.051);
   body(b,x,z,3.07,.653,y,y+3.407,'display');
   q.hoop(x,y+1.957,z+.093,1.098,.025,brass,bronze,'z',52);
   for(let k=-25;k<26;k++){
     let a=k*.085;
     q.pole([x+.922*sin(a),y+1.957+.922*cos(a),z+.111],[x+1.033*sin(a),y+1.957+1.033*cos(a),z+.111],.022,abs(k)<=4?0x93ebc7:brass,abs(k)<=4?lit:bronze,6)
   }
   cursor.pole([0,0,.12],[0,.883,.12],.031,led,lit,8);cursor.pole([0,0,.089],[0,0,.156],.092,brass,bronze,14);
   cursor.end();let busy=false;
   const marks=Array.from({length:6},(_,k)=>{
      const u=x+(k-2.5)*.326;
      q.pole([u,y+.728,z+.066],[u,y+.728,z+.105],.097,0x596861,bronze,12);
      return [0x8ce9c3,0xef8d60].map(c=>{
        const g=group('训练记录 · '+(k+1),q.parent,u,y+.728,z+.112),p=model(g,false);
        p.pole([0,0,0],[0,0,.014],.076,c,lit,14);p.end();g.visible=false;return g
      })
   });
   const resetMarks=()=>marks.forEach(pair=>pair.forEach(g=>g.visible=false));
   animate.push(t=>{if(!busy&&b.near.visible)axis.rotation.z=1.338*sin(t*.932)});
   spot(b,i,x,z+1.563,'浪峰平衡 · 六次计时挑战',()=>{
     let n=0,hits=0,last=-1,phase=.87,msg='指针到绿区时按空格';
     let s={kind:'rest9',title:'浪峰平衡',buttons:[
       ['Space','按下',()=>{
         if(n===6||last>0&&s.t-last<.39)return;
         last=s.t;n++;
         marks[n-1][abs(axis.rotation.z)<.391?0:1].visible=true;
         if(abs(axis.rotation.z)<.391){hits++;msg='命中绿区'}else msg='再看准一些'
       },'main'],
       ['KeyQ','重来',()=>{n=hits=0;last=-1;phase=.87;resetMarks();msg='指针到绿区时按空格'}],['KeyE','离开',()=>Trips.leave(true)]
     ],free:()=>{busy=false;resetMarks()}};
     s.tick=dt=>{
       if(n<6){phase+=dt*(1.619+.077*hits);axis.rotation.z=1.364*sin(phase)}
       Trips.status(n===6?'成绩　'+hits+' / 6':msg+'　'+hits+' 中 · '+n+' 次','空格按下 · Q 重来 · E 离开',n/6)
     };
     s.lens=()=>Trips.camera(b.x+x,F+y+1.964,b.z+z+3.538,0,0,47);
     busy=true;Trips.begin(s)
   })
 }
 function wellness(){
   const b=site('portMotion','弦月运动馆',-29.972,-253.118,['运动礼宾 · 装备店','浪峰平衡','滨海伸展台','浮潜装备','水疗休息室','海湾日光台'],4.334,.79),m=b.outer;
   const colors=[0x44827a,0x41636c,0x867565];
   for(let i=0;i<6;i++){
     const y=b.levels[i],d=14.321-i*.711,w=21.614-i*.972,u=-i*.456,r=3.309+i*.213;
     const q=detail(b,i,36),h=i?4.334:5.124;
     slab(b,u,0,w,d,y,r,i%2?pearl:sand);
     if(i===5){
       guard(b,shape(u,0,w-.113,d-.108,r-.052),y);
       boxbed(b,-7.443,y,-3.893,4.263,1.261);
       tasting(b,q,i,-1.933,-2.04,green,'SunTea','日光茶饮',['juice','coffee']);
       service(b,i,-1.933,-3.562,'cafe','日光台 · 手冲体验');
       for(let j=0;j<3;j++){
         let x=-4.857+j*3.336;
         round(q,x,y+.071,2.99,1.736,2.692,.28,.453,wood,walnut);
         round(q,x,y+.338,2.99,1.686,2.731,.157,.453,pearl,linen);
         q.panel(x,y+.568,2.022,1.282,.237,.515,j===1?sea:mint,linen,.087,[.211,0,0]);
         body(b,x,2.99,1.753,2.712,y,y+.617,'seat');
         spot(b,i,x+(j===0?.907:0),.931,'海景躺椅 · 看海',()=>rest(b,i,x,2.346,PI,-.223,'弦月日光台'),1.414)
       }
       for(let j=0;j<=11;j++){
         let x=-8.778+j*1.049,H=y+3.132+.317*cos(.42*j);
         m.panel(x,H,-1.62,.58,.16,4.91,pearl,stone,0,[0,-.044,.077*sin(j)])
       }
       for(let x of [-8.67,2.69])for(let z of [-3.39,.013]){
         m.disc(x,y+1.537,z,.085,3.02,brass,bronze,9);
         body(b,x,z,.172,.172,y,y+3.421,'post')
       }
       body(b,-3.031,-1.62,12.133,4.967,y+2.752,y+3.588,'shade');continue
     }
     const opens=i?[]:[['N',-1.727,3.911],['E',0,3.211]];
     skin(b,u,0,w-1.281,d-1.105,y,h,r-.446,opens,0x8dc1c5);
     // An unbroken, twisting copper sunshade follows one quarter-turn each level.
     for(let k of twins){
       const edge=shape(u,0,w-.624,d-.664,r-.116,9);
       for(let j=0;j<10;j++){
         let n=(j+(k===1?0:20)),p=edge[n],t=sin((j+i*1.43)*.413);
         m.panel(p[0],y+(h-.46)*.5,p[1],.161,h-.461,.614,j%3?0xbf946f:brass,j%3?walnut:bronze,0,[0,-j*PI/18+t*.64,0])
       }
       m.panel(u,y+h-.381,d*.5-.324,w-2*r+.516,.088,.278,brass,bronze);
       for(let j=0;j<6;j++){
         let x=u+(w*.5-r)*(.123+j*.163)*k;
         m.panel(x,y+h-.61,d*.5-.341,.103,.519,.252,0x386056,stone)
       }
     }
     let p=shape(u,0,w+.052,d+.07,r+.027,9);
     const run=(j,t)=>{
       const a=p[j],h1=y+1.149+.493*sin(a[0]*.331+i*1.142);
       return [a[0],h1+t,a[1]]
     };
     each(p,(a,e,j)=>{
       let k=(j+1)%p.length;
       if(!i&&(j===29||j===39))return;
       m.face(run(j,0),run(k,0),run(k,.251),run(j,.251),pearl,stone);
       m.face(run(j,-.03),run(k,-.03),run(k,0),run(j,0),led,lit)
     });
     if(!i){
       way(b,-1.702,-8.025,4.67,2.183);way(b,12.661,0,4.881,3.666);
       door(b,-1.727,-6.608,0,-1);door(b,10.16,0,1,0);
       round(m,-1.727,3.162,-6.784,7.967,2.174,.283,.571,brass,bronze);
       m.panel(-1.727,4.042,-6.876,6.879,1.278,.364,0x224d52,stone);
       letters(b.near,-1.727,4.059,-7.089,b.title,'C R E S C E N T    M O T I O N',4.962,PI);
       desk(b,-.77,0,2.207,5.671,green);host(b,-.73,3.46,PI);
       for(let j=0;j<4;j++)pendant(q,-2.78+1.311*j,4.731,2.14,1.963);
       service(b,0,-.82,.668,'wellness','弦月运动馆 · 训练与休息');
       counter(b,0,'Motion','运动礼宾装备',-2.573,2.207,PI,1.004,['sun','socks'],.79,.984,1.536,1.228);
       pin(b,0,-.93,.021,PI,'二楼平衡挑战，三楼伸展，五楼休息，六楼看海。电梯在西侧。')
     }else if(i===1)balance(b,q,i,.179,-2.479);
     else if(i===2){
       for(let j=0;j<3;j++){
         let x=-3.71+j*3.123;
         round(q,x,y+.009,1.937,1.138,2.516,.04,.127,colors[j],linen);

         spot(b,i,x,2.523,'滨海伸展 · 看海舒展',()=>rest(b,i,x,2.676,PI,-.125,'滨海伸展'),1.206)
       }
       boxbed(b,-1.068,y,-3.564,6.871,1.212)
     }else if(i===3){
       for(let j=0;j<4;j++){
         let x=-4.29+j*2.002;
         round(q,x,y,-2.156,1.61,.885,.94,.305,pearl,stone);
         body(b,x,-2.156,1.64,.936,y,y+2.229,'display');
         rim(q,shape(x,-2.156,1.622,.896,.312,4),null,y+.85,.042,brass,bronze);
         rim(q,shape(x,-2.156,1.619,.889,.311,4),null,y+.122,.028,led,lit);
         const pair=[['sun','sunscreen'],['goggles','towel'],['socks','kit'],['water','goggles']][j];
         counter(b,i,'Dive'+j,['防晒装备','浮潜装备','徒步补给','潜水补给'][j],x,-2.156,0,.94,pair,.706,.926)
       }
     }else{
       desk(b,-1.139,y,-2.975,4.739,teal);
       service(b,i,-2.792,-1.543,'wellness','水疗休息 · 晨光健身');
       counter(b,i,'Spa','水疗用品',-.469,-2.975,0,1.004,['towel','soap','kit','sunscreen'],.771,1,1.502,1.713)
     }
     if(!i||i===1||i===4){
       sofa(b,q,i===4?-2.177:i===1?-4.371:3.865,y,i===4?2.766:i===1?3.755:-4.23,3.341,colors[i%3],i===4||i===1?-1:1);
       cafe(b,q,i===4?3.525:4.738,y,i===4?.801:2.337,green)
     }
     plantPot(b,u-5.77,y,-2.659,.382);
     if(i>0)for(let j=-1;j<=1;j++)pendant(q,u+j*3.844,y+3.957,-.363,.638)
   }
   shaft(b,-7.343,1.044,PI/2,2.417,1.778)
 }
 // A small glass winter garden. The floral design can be assembled and
 // photographed here; finished bouquets have their own plinth and price.
 function stem(q,x,y,z,h,a,c){
   let u=x+.338*h*cos(a),v=z+.338*h*sin(a),k=y+h;
   q.pole([x,y,z],[u,k,v],.009,0x54804c,plain,4);
   for(let s of twins){
     let t=.531+.121*s,l=a+s*1.43;
     let p=(b,w)=>[L(x,u,t)+.264*h*cos(l)*b+.073*h*w*sin(l),y+h*t+.241*h*b,L(z,v,t)+.264*h*sin(l)*b-.073*h*w*cos(l)];
     const leaf=(u,s)=>{
       const a=p(u,s*sin(PI*u));
       a[1]+=.048*sin(PI*u)-.022*abs(s)*sin(u*PI)+.014*s*sin(2*PI*u);
       return a
     };
     for(let j=0;j<4;j++)for(let k of twins){
       const f=j/4,g=(j+1)/4;
       q.face(leaf(f,0),leaf(g,0),leaf(g,k),leaf(f,k),s*k>0?0x498157:0x37694a,plain)
     }
   }
   for(let j=0;j<6;j++){
     let b=a+j*1.047;
     const p=(d,w)=>[u+d*.154*cos(b)-.067*w*sin(b),k+.171*d-.109*d*d+.023*w*w,v+d*.154*sin(b)+.067*w*cos(b)];
     for(let s of twins){
        const a=p(.439,s),b=p(.723,s*.74),d=p(.945,s*.37);
        q.face(p(0,0),a,b,p(.589,0),c,plain);
        q.face(p(.589,0),b,d,p(1,0),c,plain)
     }
   }
   q.disc(u,k+.038,v,.042,.033,0xeabd62,plain,9)
 }
 function glasshouse(){
   const b=site('portBloom','澜花温室',94.38,-256.63,['鲜花与选品','手作花束','海面花园'],4.235),m=b.outer;
   for(let i=0;i<3;i++){
     let y=b.levels[i],q=detail(b,i,33);
     slab(b,0,0,17.084,10.376,y,1.975);
     if(i<2){
       skin(b,0,0,16.481,9.749,y,4.235,1.875,i?[]:[['N',0,3.574],['W',0,2.648]],0x9fc4b9);
       for(let s of twins){
         for(let j=0;j<8;j++){
           const z=s*4.971,x=-6.014+j*1.718;
           if(!i&&s<0&&abs(x)<2)continue;
           m.panel(x,y+1.963,z,.121,3.902,.243,green,bronze);
           m.panel(x,y+1.984,z+.136*s,.024,3.719,.031,brass,bronze)
         }
         let z=s*4.735;
         m.panel(0,y+3.317,z,15.23,.07,.172,brass,bronze)
       }
       for(let j=0;j<3;j++)pendant(q,-3.614+j*3.25,y+3.856,.181,1.145)
     }else{
       guard(b,shape(0,0,16.928,10.213,1.939),y);
       tasting(b,q,2,-2.719,-2.831,green,'GardenTea','温室饮品',['tea','coffee']);
       cafe(b,q,2.174,y,2.372,teal);
       service(b,2,-4.932,-2.445,'cafe','温室饮品 · 手冲体验');
       spot(b,2,2.051,.917,'海风花园 · 临窗看海',()=>rest(b,2,1.203,2.508,2.78,-.203,'海风花园'));
       for(let k=0;k<4;k++)boxbed(b,-6.822+k*3.327,y,4.029,2.913,1.09);
       // Two intersecting barrel vaults of thin glass, each swept on its own ribs.
       for(let s of twins){
         const p=(v,j)=>[s*3.612+3.618*cos(v*PI/12),y+2.431+1.966*sin(v*PI/12),-4.321+j*1.08];
         for(let j=0;j<=8;j++){
           for(let k=0;k<12;k++){
             m.pole(p(k,j),p(k+1,j),.046,green,bronze,5);
             if(j<8){
               m.face(p(k,j),p(k+1,j),p(k+1,j+1),p(k,j+1),0x92c6c2,lowE);
               b.low.face(p(k,j),p(k+1,j),p(k+1,j+1),p(k,j+1),0xa1c1bc,plain)
             }
           }
         }
       }
       for(let x of [-7.23,0,7.23]){
         for(let z of [-4.321,4.319]){
           m.disc(x,y+1.208,z,.073,2.461,green,bronze,9);body(b,x,z,.146,.146,y,y+2.47,'post')
         }
         m.panel(x,y+2.41,0,.12,.14,8.752,brass,bronze)
       }
       body(b,0,0,14.481,8.74,y+2.392,y+4.473,'roof')
     }
     if(!i){
       door(b,0,-4.874,0,-1);door(b,-8.241,0,-1,0);
       way(b,0,-5.787,4.331,1.56);way(b,-8.492,-2.81,2.265,5.622);
       round(m,0,2.994,-4.872,6.639,1.724,.181,.679,green,bronze);
       m.panel(0,3.549,-4.987,5.676,.901,.136,green,stone);
       letters(b.near,0,3.565,-5.068,b.title,'G L A S S H O U S E',3.482,PI);
       desk(b,.11,0,1.14,3.72,teal);host(b,.14,2.178,PI);
       counter(b,0,'Florist','澜花温室',.11,1.14,PI,1.004,['flowers','shell','jam','postcard'],.832,1,1.413,2.045);
       pin(b,0,.042,-1.281,PI,'商场南侧海岸，买花束，或乘梯到二层亲手配花。')
     }
     if(i<2)for(let k=0;k<3;k++){
       let x=-5.766+k*3.93,z=3.81;
       boxbed(b,x,y,z,3.627,1.347);
       for(let j=0;j<7;j++)stem(q,x+(j-3)*.394,y+.449,z,.71+hash(j,k)*.58,j*2.431,[rose,pearl,0xb64853,coral][(k+j)%4])
     }
     if(i===1){
       const x=-2.682,z=-1.223;
       desk(b,.914,y,1.002,2.791,green);
       counter(b,i,'Bouquet','花艺成品柜',.914,1.002,PI,1.004,['flowers','soap','shell'],.804,1,1.512);
       desk(b,x,y,z,3.549,0xb9906d);
       spin(q,x,y+1.017,z,[[.195,0],[.344,.204],[.291,.53],[.166,.674],[.184,.702]],0x3b7477,bronze,24);
       const bouquet=[],flowers=[[0xbc4256,0xf4bc9e,pearl],[0x7393b3,0x9c76a1,pearl],[0xf8c769,0xd39762,pearl]];
       for(let j=0;j<3;j++){
         let f=group('花色 '+j,b.near),v=model(f,false);
         for(let k=0;k<17;k++)stem(v,x,y+1.589,z,1.01+.44*hash(k,13),k*2.411,flowers[j][k%3]);
         v.end();f.visible=!j;bouquet.push(f)
       }
       let hue=0;
       spot(b,i,x,.293,'配花台 · 设计花束',()=>{
         let s={title:'澜花温室 · 配花台',kind:'rest9',buttons:[
           ['KeyQ','换花色',()=>{bouquet[hue].visible=false;hue=(hue+1)%3;bouquet[hue].visible=true}],
           ['Space','留影',()=>Trips.snapshot('手作花束 · '+['海棠','雾蓝','琥珀'][hue])],
           ['KeyE','离开',()=>Trips.leave(true),'main']
         ]};
         s.tick=()=>Trips.status(['海棠','雾蓝','琥珀'][hue]+' · 手作花束','Q 换花色 · 空格拍照 · E 返回');
         s.lens=()=>Trips.camera(b.x+x,F+y+2.112,b.z+1.537,clamp(s.pan,-.62,.62),clamp(s.tilt,-.34,.34),46);Trips.begin(s)
       })
     }
   }
   bloomRooms(b);
   shaft(b,5.924,-1.604,-PI/2,2.317,1.495)
 }
 // The street stays at its former grade. These paths only cross turf and stop
 // short of each curb, lamp island, coach platform and pedestrian trunk.
 function promenade(){
   const [film,supper,motion,post,bloom]=sites;
   function apron(b,x,z,w,d){
     way(b,x,z,w,d,1.727);
     for(let j of twins){
       if(w>d)b.outer.panel(x,-.107,z+j*(d/2-.119),w-.51,.013,.033,brass,bronze);
       else b.outer.panel(x+j*(w/2-.119),-.107,z,.033,.013,d-.517,brass,bronze)
     }
   }
   function tree(b,x,z,scale=1){
     let y=-.212;
     round(b.outer,x,y,z,1.932,1.853,.335,.817,ash,stone,6);
     round(b.outer,x,y+.318,z,1.851,1.781,.064,.795,0x615740,plain);
     body(b,x,z,1.911,1.851,y,y+.519,'garden');
     nursery.boxPlant('palm',b.x+x,F+.17,b.z+z,scale*4.833,hash(x*19,z*19)*6.2,1.06,0xe7eeca,true,104);
     for(let k=0;k<5;k++)nursery.fern(b.x+x+.667*cos(1.26*k),F+.174,b.z+z+.646*sin(1.26*k),.794,k,k%4)
   }
   function bollard(b,x,z,h=.728){
     let m=b.outer;
     m.disc(x,h*.5-.162,z,.072,h,iron,bronze,8);
     m.disc(x,h-.168,z,.079,.106,led,lit,9);m.disc(x,h-.101,z,.096,.044,brass,bronze,9);
     body(b,x,z,.18,.184,-.208,h-.076,'post')
   }
   function walkshade(b,x,z,w){
     const q=b.outer;
     for(let j of twins)for(let k of twins){
       let u=x+j*(w*.5-.257),v=z+k*.826;
       q.disc(u,1.487,v,.049,3.216,brass,bronze,9);body(b,u,v,.103,.103,-.201,3.177,'post')
     }
     for(let s of twins){
       q.panel(x,3.093,z+.827*s,w,.149,.115,wood,walnut);
       q.panel(x,3.024,z+.827*s,w-.236,.039,.131,led,lit)
     }
     for(let i=0;i<23;i++)q.panel(x+(i-11)*w/23,3.266+.057*cos(i*.571),z,.171,.126,2.486,sand,walnut,0,[0,.141,.068*cos(i*.571)]);
     body(b,x,z,w,2.472,2.993,3.427,'shade')
   }
   // Entrance of the cinema looks north, on to the existing cross promenade.
   apron(film,22.8,-.331,3.415,2.614);
   apron(film,23.182,-3.476,2.446,4.953);
   tree(film,21.121,-4.936,.731);tree(film,23.097,2.913,.86);
   for(let x of [-15.742,-8.771,8.003,15.494]){
     boxbed(film,x,-.194,-5.501,5.084,.807,true);
     bollard(film,x+2.897,-5.492)
   }
   // Connect the quiet gallery entrance and the bank without touching the
   // existing north/south spine in front of either door.
   for(let s of twins){
     let x=s*7.694;
     boxbed(post,x,-.199,5.704,3.353,1.055);
     bollard(post,x-s*2.071,5.698);
     for(let j=0;j<4;j++){
       let u=s*(2.331+j*.915);
       post.outer.panel(u,3.019,5.115,.019,1.198,.019,brass,bronze);
       spin(post.outer,u,2.493,5.115,[[.049,0],[.181,.063],[.172,.389],[.063,.423]],j%2?led:0xa85341,j%2?lit:linen,11)
     }
   }
   tree(post,10.807,-.931,.77);tree(post,-11.791,1.386,.901);
   apron(supper,-2.278,.109,.727,24.037);
   for(let j=0;j<3;j++){
     let z=-6.612+j*6.871;
     for(let k of twins){
       let v=z+k*2.131;
       supper.outer.disc(-1.598,3.451,v,.016,.643,brass,bronze,6);
       spin(supper.outer,-1.598,2.098,v,[[.077,0],[.183,.109],[.219,.298],[.182,.526],[.069,.598]],j===1?0xffd694:0xd97144,lit,19);
       for(let t of [.079,.28,.491])supper.outer.disc(-1.598,2.098+t,v,t===.28?.224:.18,.024,brass,bronze,16)
     }
   }
   // Brass sign at the north end faces the turn from Mall10's west door.
   letters(supper.near,-.512,2.208,-12.532,supper.title,'NIGHT  KITCHENS',1.977,PI);
   for(let j of [-1,1]){
     let u=-.513+j*.935;
     supper.outer.panel(u,1.861,-12.517,.036,3.652,.021,brass,bronze)
   }
   // Deck on the garden side of the final coach stop.
   apron(motion,14.381,-.19,5.281,3.201);
   apron(motion,-14.662,-1.173,8.247,6.313);
   apron(motion,-16.95,-6.39,3.632,4.153);
   for(let i=0;i<3;i++){
     tree(motion,-18.059+i*2.96,2.987,.756+i*.063);
     bollard(motion,-18.109+i*3.347,-4.872)
   }
   for(let j of twins){
     let x=-14.571+2.167*j;
     sofa(motion,motion.outer,x,-.114,.581,3.527,j<0?green:sea,-1)
   }
   walkshade(motion,-14.617,.714,8.004);
   boxbed(motion,6.287,-.212,-8.329,6.814,1.073);
   tree(motion,-7.814,-8.282,.851);
   tree(motion,12.873,3.491,.816);
   // A pocket-sized shade garden facing the sports centre. Three free bays
   // connect with the old pavement and never encroach on the coach stop.
   const park=site('portParkBatch','树荫口袋花园',22.863,-255.783,['树荫'],1);
   apron(park,0,0,14.141,8.968);apron(park,-8.811,-.191,4.023,3.137);
   walkshade(park,.595,-1.432,10.219);
   sofa(park,park.outer,.531,-.115,-1.607,4.791,teal,1);
   const seat=R8.action(park.x+.447,1.727,park.z-.481,1.666,'棕榈花园 · 小坐',()=>rest(park,0,.581,-1.561,PI,-.107,'中央港花园'),()=>abs(P.y-1.727)<1.14,.41);
   actions.push(seat);
   for(let k of twins){
     tree(park,k*5.609,-3.607,1.146);
     boxbed(park,k*4.206,-.127,3.509,4.251,1.092);
     bollard(park,k*6.087,2.284)
   }
   // Main path passes between existing palm islands at x=86.4.
   apron(bloom,-7.893,-12.171,2.477,9.113);
   apron(bloom,-4.423,-6.831,9.184,1.928);
   apron(bloom,-9.749,-3.407,2.362,7.797);
   tree(bloom,-11.887,-3.246,.899);
   tree(bloom,9.767,-3.183,.728);
   boxbed(bloom,4.541,-.214,-5.968,5.218,.867);
   for(let z of [-8.932,-13.881])bollard(bloom,-9.371,z);
   walkshade(bloom,-4.863,-6.824,5.266);
   for(let x of [-2.196,2.196])bollard(bloom,x,-5.58)
 }
 function touches(){
   const [film,supper,motion,post,bloom]=sites;
   function deskSet(b,x,z,a){
     let g=group('礼宾 · 精工细节',b.near,x,1.013,z,a);
     lod.push({g,x:b.x+x,y:F,z:b.z+z,r:26});
     let q=model(g,false);
     q.panel(.621,.012,.032,.336,.023,.186,iron,bronze);
     q.panel(.62,.104,.016,.057,.191,.038,brass,bronze);
     q.panel(.621,.243,.019,.463,.273,.059,ink,bronze,.018,[-.174,0,0]);
     q.panel(.621,.244,.049,.43,.244,.009,0x467675,plain,0,[-.174,0,0]);
     for(let j=0;j<4;j++){

       q.panel(-.062,.011+j*.009,.083,.34,.008,.214,j%2?sand:green,linen,0,[0,j*.081,0])
     }
     HarborStudio103.screen(g,b===post?['明信片投递',['选择明信片','投递与纪念','邮资 '+civicSpec.services.post.price+' 岛币'],'#793d32']:
        ['弦月运动馆',['平衡挑战　2F','滨海伸展　3F','浮潜装备　4F']],.621,.251,.057,.405,.223,0,-.174);
     for(let j=0;j<5;j++)for(let k=0;k<3;k++)q.panel(.508+j*.056,.036,.179+k*.043,.043,.019,.031,0xb6cfc5,plain);
     spin(q,-.987,.001,0,[[.098,0],[.171,.131],[.141,.224],[.064,.313],[.067,.326]],0x779b91,bronze,18);
     for(let j=0;j<6;j++)stem(q,-.986,.283,.007,.48+.161*sin(j*3.449),2.41*j,j%2?led:rose);
     q.end()
   }
   deskSet(motion,.021,2.204,PI);deskSet(post,-2.117,-1.434,0);
   // Framed vista at the back of the ticket lobby and art-deco canopy.
   const m=film.outer;
   let q=detail(film,0,39);
   for(let s of twins){
     for(let j=0;j<6;j++){
       let u=s*(.297+j*.356);
       m.panel(u,2.208,4.487,.079,4.316,.162,wood,walnut)
     }
     for(let j=0;j<3;j++)m.pole([s*2.331,4.371,4.392],[s*(2.762+j*.494),.483,4.386],.044,brass,bronze,7)
   }
   printPanel(q,0,2.162,4.29,3.783,2.493,6,PI);
   for(let s of twins)for(let i=0;i<11;i++)m.bulb(s*(.157+i*.371),3.153,-5.344,.052,.044,.054,led,lit);
   for(let j=0;j<6;j++){
     let x=5.789+j*1.998;
     m.panel(x,5.071,0,.096,.036,7.357,brass,bronze);
     for(let s of twins)m.panel(x,5.042,s*3.224,.131,.026,1.102,led,lit)
   }
   for(let x of [7.371,9.824,12.264])for(let s of twins){
     let z=s*2.094;
     m.panel(x,.048,z,1.391,.04,2.998,iron,bronze);
     m.panel(x,.061,z-s*1.491,1.249,.021,.021,led,lit)
   }
   for(let j=0;j<2;j++){
     let n=j+1,y=film.levels[n];
     for(let s of twins)boxbed(film,-10.182+s*5.878,y,-4.278,4.326,.721)
   }
   // Reveal a staggered nautical motif across the wellness facade.
   for(let i=1;i<5;i++){
     let x=-i*.456,y=motion.levels[i],z=(14.321-i*.711)*.5;
     for(let s of twins){
       const p=t=>[x+(5.859-i*.289)*(t*2-1),y+.798+.27*cos(t*TAU+i),s*(z+.009)];
       for(let j=0;j<16;j++)motion.outer.pole(p(j/16),p((j+1)/16),.032,led,lit,5);
       if(s===-1)for(let k of [-1,1]){
         let u=x+k*3.965;
         boxbed(motion,u,y,-z+.271,2.538,.744,true);

       }
     }
   }
   for(let i of [0,2,3,4]){
     let y=motion.levels[i],g=detail(motion,i,24);
     let z=i===0?4.863:i===2?4.449:i===3?4.181:-4.381;
     for(let j of twins){
       for(let k=0;k<8;k++){
         const x=-.467*i+j*(3.106+.316*k);
         g.panel(x,y+1.749,z,.106,3.489,.148,wood,walnut)
       }
     }
   }
   for(let j=0;j<3;j++){
     const u=2.31+j*1.77;
     for(let k=0;k<5;k++)stem(bloom.outer,u+k*.16,.203,-5.966,.734+.32*hash(j,k),k*2.41,k%2?coral:pearl)
   }
   for(let j=0;j<2;j++){
     const g=detail(bloom,j,32),y=bloom.levels[j];
     for(let s of twins)for(let k=0;k<5;k++){
       let u=4.694*s+.585*(k-2),v=-3.249;
       if(!j&&s<0&&k===0)continue;
       round(g,u,y,v,.538,.608,.71,.132,wood,walnut,3);
       body(bloom,u,v,.554,.659,y,y+.939,'display');
       spin(g,u,y+.718,v,[[.102,0],[.17,.147],[.097,.296],[.086,.381]],mint,bronze,13);
       for(let t=0;t<6;t++)stem(g,u,y+1.063,v,.681+.147*sin(t),t*2.363,t%2?rose:pearl)
     }
   }
 }

 // Warm spill pools have independent opacity at midday, sunset and night;
 // a single geometry covers each location, with no extra real-time lights.
 const haloTex=R8.canvasTexture(64,64,p=>{
   let g=p.createRadialGradient(32,32,0,32,32,32);
   for(let [r,v] of [[0,.84],[.214,.55],[.579,.136],[1,0]])g.addColorStop(r,'rgba(255,198,116,'+v+')');
   p.fillStyle=g;p.fillRect(0,0,64,64)
 },'柱脚漫光');
 const haloMat=new T.MeshBasicMaterial({map:haloTex,transparent:true,opacity:.11,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
 const dimMat=new T.MeshBasicMaterial({map:haloTex,transparent:true,opacity:.51,color:0x221109,depthWrite:false,side:T.DoubleSide});
 function pool(b,plumes,color){
   const p=[],uv=[],index=[];
   for(let [x,y,z,w,d] of plumes){
     let i=p.length/3;
     p.push(x-w,y,z-d,x-w,y,z+d,x+w,y,z+d,x+w,y,z-d);
     uv.push(0,0,0,1,1,1,1,0);index.push(i,i+1,i+2,i,i+2,i+3)
   }
   const g=new T.BufferGeometry();g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   R8.draw(b.near,g,color,'近景漫光',false).renderOrder=-4
 }
 function finishing(){
   const [film,food,motion,post,bloom,park]=sites;
   animate.push(()=>{haloMat.opacity=.076+.349*nightMix.value+.136*midnight9.value});
   for(let b of sites){
     let dim=[],shine=[];
     for(let [x,z,w,d,,base,top,k] of volumes){
       if(abs(x-b.x)>(b===film?22:12)||abs(z-b.z)>(b===food?14:9)||top<F+.39)continue;
       if(k==='counter'||k==='seat'||k==='garden'){
         const W=k==='counter'?1.23:1.11;
         dim.push([x-b.x,base-F+.018,z-b.z,w*.687+.532,d*.724+.387]);
         if(k==='counter')shine.push([x-b.x,base-F+.026,z-b.z,w*.556+W,d*.694+W])
       }
     }
     if(b===food)for(let j=0;j<12;j++)shine.push([-1.227,.017,-10.397+1.913*j,1.994,1.489]);
     if(b===film)for(let j=0;j<6;j++)shine.push([5.817+j*2,.041,0,1.16,2.47]);
     if(b===motion)for(let k=0;k<4;k++)shine.push([-2.78+1.311*k,.019,1.127,1.449,2.71]);
     if(b===bloom||b===post)for(let s of twins)shine.push([s*1.846,.029,b===bloom?-4.016:3.757,1.527,1.313]);
     if(shine.length)pool(b,shine,haloMat);if(dim.length)pool(b,dim,dimMat)
   }
   // Rounded planter edges and finials carry a softer material through the corners.
   for(let b of [film,motion,post,bloom]){
     for(let i=0;i<b.levels.length;i++){
       let y=b.levels[i],v=b.exit;
       let a=b===motion?PI/2:b===bloom?-PI/2:b===film?PI:0,dx=sin(a),dz=cos(a);
       const x=v[0]-.874*dx,z=v[1]-.874*dz;
       b.outer.panel(x,y+.021,z,1.78,.04,.721,brass,bronze,0,[0,a,0]);
       for(let j=0;j<4;j++)b.outer.panel(x+j*.078*dx,y+.046,z+j*.078*dz,1.565,.011,.018,iron,bronze,0,[0,a,0])
     }
   }
   // Keep the timber menu slats and lanterns above the new sale trays.
   for(let i=0;i<3;i++){
     let z=-6.629+i*6.889;
     food.outer.panel(.053,2.987,z,.078,.517,5.214,0x47382b,walnut);
     // The canopy lanterns have metal hangers, not free-floating bulbs.
     for(let s of twins)food.outer.disc(-1.598,3.199,z+s*2.131,.011,1.035,brass,bronze,5)
   }
   // Theatre seat numbers and foot lights are only resolved from the auditorium.
   let seats=detail(film,0,31);
   if(!palm45)for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let s of twins){
     let x=7.378+i*2.447,z=s*(1.089+j*.946);
     seats.panel(x-.475,.798,z,.037,.11,.222,brass,bronze);
     for(let k of twins)seats.panel(x-.501,.803,z+.041*k,.016,.051,.018,ink,bronze)
   }
   for(let k=0;k<16;k++){
     let z=-3.681+k*.491;
     film.outer.panel(17.237,4.719,z,.041,.108,.087,brass,bronze)
   }
   // Folding table cards and fabric trim under the greenhouse counter.
   for(let b of [post,bloom,motion,film]){
     const [x,y,z,w,a]=b===post?[-3.635,0,-1.028,6.147,0]:b===film?[-4.371,0,1.211,3.621,PI]:b===motion?[-.77,0,1.766,5.552,PI]:[.11,0,.702,3.627,PI];
     for(let j=0;j<=18;j++)b.outer.panel(x+w*(j-9)/21,.528,z,.026,.694,.023,brass,bronze);
     b.outer.panel(x,.526,z+.032*cos(a),1.936,.531,.041,ink,bronze);
     letters(b.near,x,.536,z+.066*cos(a),b.title,'T W I N   /   P O R T',1.681,a)
   }
 }

 let attendant=null;
 function streetStudio103(){
   const [film,food,motion,post,flowers]=sites;
   // Each cook works along the rear wall. A clear serving edge remains
   // for stock and a separate customer-facing menu quotes the catalogue.
   const bar=detail(food,0,31);
   for(let i=0;i<3;i++){
      const z=-6.629+i*6.889;
      const keys=[['meal','fish','water','berry','milk'],['coffee','juice','cake','tea','water'],['bread','loaf','bun','jam','milk']][i];
      const title=['港口鲜食','果子汽水','椰香面包'][i];
      const menu=R8.canvasTexture(408,272,(c,W,H)=>{
         const {ink:text}=HarborStudio103;
         c.fillStyle=['#783b34','#22594d','#805038'][i];c.fillRect(0,0,W,H);
         text(c,title,21,41,28,'#ffe4a3');text(c,'岛币',330,41,20,'#fce9c5',65);
         for(const [n,key] of keys.entries()){
            const row=civicSpec.items[key],y=85+n*41;
            text(c,row.name,22,y,24,'#fff5dd',289);
            text(c,String(row.price),337,y,23,'#f9dbaa',60);
            c.fillStyle='rgba(241,227,181,.32)';c.fillRect(21,y+11,362,1)
         }
      },title+' · 柜前价格');
      bar.panel(1.553,2.285,z-1.163,.107,1.467,2.179,wood,walnut);
      R8.printOn(bar.parent,menu,1.489,2.285,z-1.163,2.079,1.386,-PI/2);
      body(food,1.552,z-1.163,.129,2.184,1.529,3.047,'sign');
      bar.panel(1.455,3.049,z-1.163,.31,.068,2.187,brass,bronze);
      bar.panel(1.382,3.011,z-1.163,.086,.027,2.129,led,lit);
      const Z=z+1.538;
      bar.panel(1.54,.449,Z,.458,.891,1.806,0x59716f,bronze);
      bar.panel(1.519,.92,Z,.548,.081,1.878,pearl,stone);
      bar.panel(1.312,.552,Z,.037,.443,1.732,iron,bronze);
      for(let k of twins)bar.panel(1.274,.849,Z+.414*k,.056,.051,.669,brass,bronze);
      if(!i){
        for(let k of twins){
           bar.disc(1.513,1.051,Z+k*.417,.236,.171,0x727876,bronze,12);
           bar.disc(1.513,1.15,Z+k*.417,.242,.036,brass,bronze,12);
           bar.disc(1.513,1.189,Z+k*.417,.066,.046,iron,bronze,9)
        }
        bar.panel(1.474,2.342,Z,.627,.32,1.762,0x536365,bronze);

        bar.panel(1.366,2.166,Z,.193,.026,1.419,led,lit)
      }else if(i===1){
        bar.panel(1.588,1.216,Z,.291,.489,1.383,0x294b48,bronze);
        bar.panel(1.459,1.489,Z,.499,.139,1.447,brass,bronze);
        for(let k of twins){
           const v=Z+k*.371;
           bar.disc(1.275,1.387,v,.097,.172,iron,bronze,9);
           bar.pole([1.251,1.386,v],[1.112,1.39,v+.044],.021,iron,bronze,6);
           coffee(bar,1.297,.962,v);
           bar.disc(1.474,1.704,v,.139,.286,0x805e39,walnut,12);
           bar.disc(1.474,1.861,v,.158,.038,iron,bronze,12)
        }
      }else{
        for(let k of twins){
           const v=Z+k*.379;
           bar.panel(1.593,1.204,v,.358,.441,.73,0xb9bbb4,bronze);
           bar.panel(1.396,1.201,v,.039,.324,.616,ink,bronze);
           bar.panel(1.371,1.194,v,.042,.028,.6,led,lit);
           bar.panel(1.342,1.39,v,.053,.046,.54,brass,bronze)
        }
      }
      body(food,1.503,Z,.584,1.901,0,i===0?1.239:i===1?1.899:1.489,'counter');
      if(!i)body(food,1.504,Z,.684,1.831,2.151,3.419,'hood')
   }
   // Equipment cabinets behind the stretching court and a dry rack of
   // rolled towels on the spa floor. These are outside the lift corridor.
   for(let i of [2,4]){
      const q=detail(motion,i,29),y=motion.levels[i],x=i===2?5.601:-6.872;
      const dir=i===2?-1:1,Z=i===2?-1.297:-2.846;
      q.panel(x,y+1.286,Z,.101,2.552,3.499,0x396156,stone);
      for(let j=0;j<5;j++)q.panel(x+dir*.286,y+.149+.575*j,Z,.623,.078,3.426,wood,walnut);
      for(let j of twins)q.panel(x+dir*.252,y+1.284,Z+j*1.655,.63,2.553,.093,wood,walnut);
      body(motion,x+dir*.242,Z,.702,3.549,y,y+2.573,'shelf');
      for(let j=0;j<4;j++)for(let k=0;k<5;k++){
         const z=Z+(k-2)*.601,h=y+.31+.575*j;
         if(i===2&&j<2){
            q.pole([x+dir*.138,h,z],[x+dir*.556,h,z],.127,[mint,coral,ink][k%3],linen,10);
            q.pole([x+dir*.556,h,z],[x+dir*.56,h,z],.048,0x445a58,plain,9)
         }else for(let l=0;l<3;l++){
            q.panel(x+dir*.308,h-.079+.084*l,z,.477,.081,.482,l===1?0xd6c5a6:pearl,linen)
         }
      }
      letters(q.parent,x+dir*.088,y+2.693,Z,i===2?'伸展器材':'浴巾取用',i===2?'STRETCH':'TOWELS',1.518,dir*PI*.5);
      q.panel(x,y+2.687,Z,.151,.48,1.723,green,bronze)
   }
   const potting=detail(flowers,1,28),y=flowers.levels[1],x=-2.682,z=-1.223;
   // Tools are clipped to the bench and kept off the hand-tied bouquet.
   for(const side of twins){
      const X=x+side*1.167;
      if(side<0){
         for(let k=0;k<4;k++){
           const u=x-1.344+k*.187;
           potting.panel(u,y+1.009,z+.337,.139,.007,.186,[sand,rose,teal,pearl][k],linen)
         }
      }else{
         for(const k of twins){
           potting.hoop(X+k*.048,y+1.024,z+.112,.044,.009,brass,bronze,'y',12);
           potting.pole([X+k*.043,y+1.026,z+.066],[X-k*.051,y+1.026,z-.163],.009,ink,bronze,6)
         }
         potting.disc(X,y+1.035,z-.028,.018,.013,brass,bronze,8)
      }
   }
   for(const i of [0,1]){
      const q=detail(flowers,i,31),Y=flowers.levels[i];
      for(let j=0;j<3;j++){
         const X=-5.766+j*3.93;
         q.panel(X,Y+.591,3.073,1.46,.384,.054,green,bronze);
         letters(q.parent,X,Y+.593,3.039,['海棠','雾蓝','琥珀'][j],'BLOOM    /    0'+(j+1),1.381,PI);
         for(let k of twins)q.panel(X+.538*k,Y+.374,3.093,.032,.749,.042,brass,bronze)
      }
   }
 }

 // Portside interiors. These share the site's floor datum, hit volumes
 // and detail lists. Only the current floor carries its hand-scale objects.
 function fitPort103(){
    const [film,diner,club,post,bloom]=sites;
    const fog=0xd9e1dc,pine=0x244847,graphite=0x2a393d,taupe=0xb39980,leather=0x905c43,
          ochre=0xc8975c,linenBlue=0x769ba5,red=0xa34c42,paper=0xf4e8d2,steel=0x93a4a4;
    const {grounding,folded,sprig,ink:write}=HarborStudio103;
    // Reuse each floor's existing material batches instead of starting
    // separate render groups for smaller furnishings.
    function room(b,i){
       const y=b.levels[i],name=b.title+' · '+(i+1)+'F';
       const q=b.details.find(q=>q.parent.name===name&&q.parent.rotation.y===0&&q.parent.position.lengthSq()===0)||detail(b,i,35);
       const shade=grounding(q.parent);
       function obstacle(x,z,w,d,h,k='case103',a=0){
          body(b,x,z,w,d,y,y+h,k,a);
          shade(x,y+.016,z,1.31*w+.31,1.27*d+.23)
       }
       // Hemmed textile on a bent rail, scalloped across its width.
       // A matching polyline protects the whole curtain, not just posts.
       function fold(x,z,U,V,h,tone,curve=.213){
          const dx=U-x,dz=V-z,len=hypot(dx,dz),N=Math.ceil(len*11);
          const at=(t,k,offset=0,flute=false)=>{
             const bow=4*curve*t*(1-t)+offset+(flute?.045*sin(2*PI*t*Math.ceil(len*2.3)+k*.587):0);
             return [x+t*dx-bow*dz/len,y+h*k,z+t*dz+bow*dx/len]
          };
          for(let j=0;j<N;j++){
             const a=j/N,d=(j+1)/N;
             for(const [u,v,c] of [[.044,.111,tone],[.111,.126,paper],[.126,.938,tone]])
               q.face(at(a,u,0,true),at(d,u,0,true),at(d,v,0,true),at(a,v,0,true),c,linen)
          }
          for(let j=0;j<5;j++){
             const a=j/5,d=(j+1)/5,p=at(a,0),r=at(d,0);
             const angle=Math.atan2(p[2]-r[2],r[0]-p[0]),w=hypot(r[0]-p[0],r[2]-p[2]);
             const x=(p[0]+r[0])*.5,z=(p[2]+r[2])*.5;
             q.panel(x,y+h*.962,z,w+.027,h*.076,.165,wood,walnut,0,[0,angle,0]);
             q.panel(x,y+.077,z,w+.026,.154,.169,pine,bronze,0,[0,angle,0]);
             q.pole(at(a,.924,.069),at(d,.924,.069),.013,led,lit,5);
             body(b,x,z,w,.168,y,y+h,'drape103',angle)
          }
          for(let t of [0,1])q.pole(at(t,0),at(t,1),.067,brass,bronze,8)
       }
       function rug(x,z,w,d,c){
          q.panel(x,y+.005,z,w,.009,d,c,linen);
          for(let s of twins){
             q.panel(x,y+.012,z+s*(d*.5-.091),w-.157,.005,.023,cloudTone(c),linen);
             q.panel(x+s*(w*.5-.091),y+.012,z,.023,.005,d-.157,cloudTone(c),linen)
          }
       }
       function cloudTone(c){return c===taupe?pearl:sand}
       function cabinet(x,z,w,d,h,c,drawers=3,dir=1){
          q.panel(x,y+.053,z,w-.166,.106,d-.131,graphite,bronze);
          q.panel(x,y+h/2+.037,z,w,h-.126,d,c,walnut);
          q.panel(x,y+h-.035,z,w+.032,.07,d+.042,pearl,stone);
          for(let k=0;k<drawers;k++){
            const X=x+(k-(drawers-1)/2)*(w-.084)/drawers;
            q.panel(X,y+h*.51,z+dir*(d*.5+.012),(w-.084)/drawers-.02,h-.237,.036,c,walnut);
            q.panel(X,y+h-.211,z+dir*(d*.5+.042),.224,.022,.041,brass,bronze)
          }
          obstacle(x,z,w+.035,d+.064,h)
       }
       function arch(x,z,w,h,c){
          const r=w/2,sy=y+h-r;
          for(let j=0;j<24;j++){
             const p=(k,r,d)=>[x+cos(PI*k/24)*r,sy+sin(PI*k/24)*r,z+d];
             q.face(p(j,r,0),p(j+1,r,0),p(j+1,.001,0),p(j,.001,0),c,stone);
             q.face(p(j,r,.014),p(j+1,r,.014),p(j+1,r-.049,.019),p(j,r-.049,.019),brass,bronze)
          }
          q.panel(x,y+(h-r)*.5,z-.039,w,h-r,.076,c,stone);
          for(let s of twins)q.panel(x+s*(r-.025),y+(h-r)*.5,z+.014,.049,h-r,.032,brass,bronze);
          body(b,x,z-.019,w,.112,y,y+h,'arch103')
       }
       return {q,y,obstacle,fold,rug,cabinet,arch,shade}
    }
    function jar(q,x,y,z,r,h,c,cap=brass){
       spin(q,x,y,z,[[r*.82,0],[r,.06*h],[r,.71*h],[r*.86,.812*h],[r*.447,.865*h],[r*.44,.963*h]],c,plain,12);
       q.disc(x,y+.938*h,z,r*.51,h*.129,cap,bronze,10);
       q.panel(x,y+.418*h,z+r*.971,1.176*r,.337*h,.009,paper,plain);
       q.panel(x,y+.459*h,z+r*1.043,r*.857,.014,.004,pine,plain)
    }
    function rolled(q,x,y,z,r,w,c,alongX=true){
       const at=(t,h)=>alongX?[x+w*t,y+h,z]:[x,y+h,z+w*t];
       q.pole(at(-.5,0),at(.5,0),r,c,linen,18);
       for(let s of twins){
          const f=at(s*.502,0);
          q.hoop(...f,r*.727,.009,paper,linen,alongX?'x':'z',15);
          q.pole(at(.5*s,0),at(.514*s,0),r*.326,0x857769,linen,12);
          q.pole(at(.352*s,0),at(.392*s,0),r+.005,sand,linen,14)
       }
    }
    function ring(q,x,y,z,rx,rz,width,finish){
       const pt=(j,s,h)=>[x+(rx+s)*cos(j*PI/20),y+h,z+(rz+s)*sin(j*PI/20)];
       for(let j=0;j<40;j++){
          const a=(s,h)=>pt(j,s,h),b=(s,h)=>pt(j+1,s,h);
          for(let k of [-width,width])q.face(a(k,0),b(k,0),b(k,.105),a(k,.105),finish,bronze);
          q.face(a(-width,0),b(-width,0),b(width,0),a(width,0),led,lit);
          q.face(a(-width,.105),b(-width,.105),b(width,.105),a(width,.105),finish,bronze)
       }
    }
    function card(q,x,y,z,w,h,angle,title,sub,color=green){
       q.panel(x,y,z,w,h,.062,color,plain,0,[0,angle,0]);
       letters(q.parent,x+.041*sin(angle),y,z+.041*cos(angle),title,sub,w*.911,angle)
    }
    function readingLight(q,x,y,z,c){
       q.disc(x,y+.023,z,.137,.043,brass,bronze,14);
       q.pole([x,y+.021,z],[x,y+.514,z],.017,brass,bronze,8);
       spin(q,x,y+.346,z,[[.218,0],[.212,.083],[.128,.226],[.064,.253],[.01,.268]],c,linen,18);
       q.disc(x,y+.351,z,.203,.019,led,lit,16)
    }
    function towels(q,x,y,z,n,c){
       for(let k=0;k<n;k++){
          const d=y+k*.098;
          q.panel(x,d+.051,z,.484,.099,.332,k%2?pearl:c,linen,0,[0,.03*sin(k),0]);
          q.pole([x-.233,d+.05,z+.151],[x+.233,d+.05,z+.151],.049,k%2?pearl:c,linen,10)
       }
    }
    function slattedFloor(q,x,y,z,w,d,n=12){
       q.panel(x,y+.004,z,w,.008,d,leather,walnut);
       for(let k=0;k<n;k++)q.panel(x+w*((k+.5)/n-.5),y+.009,z,w/n-.006,.009,d,k%4?0xc8a98b:0xc19e7c,walnut)
    }
    function lowBench(r,x,z,w,c){
       const {q,y,obstacle}=r;
       for(let k of twins)q.panel(x+k*w*.359,y+.225,z,.114,.431,.59,wood,walnut);
       round(q,x,y+.395,z,w,.721,.097,.163,wood,walnut,3);
       round(q,x,y+.491,z,w-.09,.676,.094,.137,c,linen,4);
       obstacle(x,z,w,.725,.61,'seat')
    }
    function teaService(q,x,y,z){
       round(q,x,y,z,1.051,.477,.032,.092,dark,walnut,4);
       for(let s of twins){
          const u=x+s*.338;
          q.disc(u,y+.046,z,.128,.024,pearl,stone,12);
          spin(q,u,y+.056,z,[[.046,0],[.087,.067],[.084,.097],[.074,.096],[.061,.059]],s<0?mint:pearl,plain,12);
          q.disc(u,y+.137,z,.071,.004,leather,plain,12)
       }
       spin(q,x,y+.032,z,[[.088,0],[.157,.061],[.171,.128],[.15,.183],[.076,.21],[.061,.235],[.012,.237]],0x896049,stone,18);
       q.hoop(x-.156,y+.171,z,.079,.015,0x925b40,stone,'z',16);
       q.pipe([[x+.136,y+.119,z],[x+.197,y+.174,z],[x+.25,y+.256,z]],.034,0x925b40,stone,8,8);
       q.disc(x,y+.294,z,.024,.058,brass,bronze,9)
    }

    // Commercial gym flywheel and belt drive. The pedals stay horizontal
    // as the crank turns. The resistance wheel turns at 2.8 times cadence.
    function cycle(r,x,z,sample){
       const {q,y,obstacle}=r;
       const a=(d,h,w=0)=>[x+w,y+h,z+d],tube=(p,b,t,c=graphite)=>q.pole(a(...p),a(...b),t,c,bronze,9);
       for(let s of twins){
          tube([s*.653,.078,-.374],[s*.653,.078,.374],.051);
          for(let k of twins)tube([s*.653,.018,.314*k],[s*.653,.099,.314*k],.056,steel)
       }
       tube([-.66,.102],[.66,.102],.054);tube([-.582,.11],[-.109,.461],.062,steel);
       tube([.646,.105],[.068,.417],.064);tube([.148,.41],[.585,1.192],.063,steel);
       tube([.566,1.118],[.686,1.419],.039);tube([-.035,.355],[-.397,1.015],.048);
       tube([-.264,.944],[.516,.903],.039,steel);
       tube([-.286,.833],[-.407,1.036],.029,brass);
       round(q,x,y+1.011,z-.389,.296,.417,.091,.138,graphite,linen,4);
       round(q,x,y+1.016,z-.158,.118,.217,.053,.055,graphite,linen,3);
       for(let j=0;j<4;j++){
          const k=.542+j*.039;
          tube([k,1.144+j*.078,-.054],[k,1.144+j*.078,-.062],.013,brass)
       }
       tube([.44,1.335,-.339],[.44,1.335,.339],.027);
       tube([.67,1.376],[.439,1.335],.033);
       for(let k of twins)q.pipe([a(.438,1.338,.32*k),a(.559,1.427,.307*k),a(.674,1.477,.233*k)],.034,graphite,linen,7,8);
       q.panel(x,y+1.474,z+.686,.335,.214,.04,graphite,bronze,0,[.422,0,0]);
       for(let j=0;j<10;j++)q.panel(x-.117+j*.026,y+1.469,z+.658,.017,.027+j*.005,.008,j<6?mint:ochre,lit,0,[.422,0,0]);
       const hub=group('弦月 · 曲柄',q.parent,x,y+.443,z-.052),wheel=group('弦月 · 飞轮',q.parent,x,y+.424,z+.467);
       const rotor=model(hub,false),disk=model(wheel,false),feet=[];
       disk.pole([-.052,0,0],[.052,0,0],.318,iron,bronze,28);
       for(let s of twins){
          disk.hoop(.056*s,0,0,.304,.016,steel,bronze,'x',32);
          disk.pole([s*.059,0,0],[s*.067,0,0],.152,green,bronze,22);
          for(let k=0;k<5;k++){
             const a=k*TAU/5;
             disk.pole([s*.06,.167*sin(a),.167*cos(a)],[s*.061,.281*sin(a+.31),.281*cos(a+.31)],.009,brass,bronze,5)
          }
          tube([.41,.114,s*.083],[.463,.419,s*.083],.031);
          tube([.462,.423,s*.08],[.462,.423,s*.121],.067,brass);
          rotor.pole([.115*s,0,0],[s*.115,s*.19,0],.023,brass,bronze,7);
          rotor.pole([.115*s,s*.19,0],[s*.21,.19*s,0],.016,iron,bronze,6);
          let foot=group('脚踏',hub,.194*s,.19*s,0),v=model(foot,false);
          v.panel(0,0,0,.131,.034,.173,graphite,bronze);
          v.pipe([[-.056,0,.033],[-.043,.077,.033],[.04,.077,.033],[.055,0,.033]],.012,leather,linen,6,6);
          v.end();feet.push(foot)
       }
       tube([-.052,.44,-.123],[-.052,.44,.123],.112);
       tube([-.045,.353,.087],[.441,.327,.087],.028);
       rotor.end();disk.end();
       obstacle(x,z,.816,1.726,1.628,'bike103');
       if(!sample)return;
       spot(club,1,x,z+1.23,'动感单车 · 节奏训练',()=>{
          let speed=0,turn=0,presses=0,last=-1,load=0;
          const drive=t=>{hub.rotation.x=t;wheel.rotation.x=t*2.8;for(let p of feet)p.rotation.x=-t};
          const s={title:'动感单车 · 节奏训练',kind:'rest9',buttons:[
            ['Space','踩踏',()=>{if(s.t-last<.17)return;last=s.t;presses++;speed=min(10.2,speed+2.89-load*.446)},'main'],
            ['KeyQ','换阻力',()=>load=(load+1)%3],['KeyE','下车',()=>Trips.leave(true)]]};
          s.tick=dt=>{
             speed*=Math.exp(-dt*(.91+load*.415));turn+=speed*dt;drive(turn);
             Trips.status('阻力 '+(load+1)+'   ·   '+Math.round(speed*60/TAU)+' 转/分   ·   '+Math.floor(turn/TAU)+' 圈',
               presses?'空格踩踏 · Q 换阻力 · E 下车':'按空格带动踏板与飞轮')
          };
          s.lens=()=>Trips.gaze(new V(club.x+x+1.092,F+y+1.277,club.z+z+1.763),new V(club.x+x,F+y+.813,club.z+z+.121),48);
          s.free=()=>drive(0);Trips.begin(s)
       },1.168,.772)
    }
    // Moulded fins with a raised foot pocket, ribbed rails and drainage
    // slots. Hung to dry behind the actual individual priced items.
    function fins(q,x,y,z,c){
       for(let s of twins){
         const u=x+s*.164;
         const p=(t,k)=>[u+k*(.086+.052*t)+.026*t*s,y+.93-.893*t+.029*k*k*t,z+.083*t*t+.026*(1-k*k)];
         for(let j=0;j<7;j++)for(let d of twins){
            const a=j/7,b=(j+1)/7;
            q.face(p(a,0),p(b,0),p(b,d),p(a,d),c,plain);
            q.pole(p(a,d),p(b,d),.012,graphite,bronze,5);
            q.pole(p(a,d*.476),p(b,d*.476),.005,steel,plain,4)
         }
         q.bulb(u,y+.827,z+.046,.084,.175,.077,graphite,linen);
         q.bulb(u,y+.903,z+.094,.057,.075,.032,steel,plain);
         for(let k=-1;k<=1;k++)q.panel(u+k*.045,y+.587,z+.054,.021,.084,.014,graphite,plain);
         q.hoop(u,y+.983,z,.07,.012,graphite,bronze,'z',12);
         q.pole([u,y+1.008,z-.146],[u,y+1.008,z+.046],.018,brass,bronze,7)
       }
    }
    function dryKit(q,x,y,z,c){
       // Shaped neoprene short suit with a bound opening and seams.
       const p=(s,t,k)=>[x+s*(.201+.044*cos(t*PI*2))*(t>.774?.93:1),y+.158+t*1.121,z+k*.063*sin(PI*(.046+.88*t))];
       for(let i=0;i<10;i++)for(let k of twins){
          const a=i/10,d=(i+1)/10;
          q.face(p(-1,a,k),p(1,a,k),p(1,d,k),p(-1,d,k),graphite,linen);
          q.face(p(k,a,1),p(k,a,-1),p(k,d,-1),p(k,d,1),c,linen);
          q.pole(p(.7*k,a,1),p(.7*k,d,1),.006,c,plain,4)
       }
       for(let s of twins){
          q.pole([x+s*.178,y+1.178,z],[x+s*.39,y+.889,z],.095,c,linen,10);
          q.pole([x+s*.37,y+.919,z],[x+s*.404,y+.874,z],.104,iron,linen,10);
          q.pole([x+s*.111,y+.202,z],[x+s*.138,y-.035,z],.113,graphite,linen,12);
          q.pole([x,y+1.369,z],[x+s*.261,y+1.229,z],.019,wood,walnut,6)
       }
       q.disc(x,y+1.283,z,.104,.061,c,linen,14);
       q.pole([x,y+1.286,z+.074],[x,y+.727,z+.074],.007,steel,bronze,6);
       q.hoop(x,y+1.435,z,.063,.011,brass,bronze,'z',12)
    }

    function training(r,i){
       const {q,y,obstacle,fold,rug,cabinet,arch,shade}=r;
       if(i===0){
          // The north and east entrance axes meet in front of reception.
          // An equipment library faces the north door behind the cashier.
          const x=-.77,z=4.788;
          rug(-.85,.068,6.688,2.472,0x839d96);
          for(let s of twins){
             fold(x+s*3.49,1.541,x+s*3.717,4.352,3.521,s<0?mint:fog,s*.364);
             const X=x+1.994*s;
             cabinet(X,z,1.726,.68,.9,s<0?wood:pine,2,-1);
             q.panel(X,2.102,z+.143,1.739,2.581,.289,pine,walnut);
             for(let j=0;j<3;j++){
               const h=.913+j*.744;
               q.panel(X,h,z-.055,1.753,.073,.559,wood,walnut);
               q.panel(X,h-.054,z-.287,1.582,.021,.052,led,lit);
               for(let k of twins){
                  const U=X+k*.392;
                  if(j===0&&s<0)towels(q,U,h+.037,z-.04,3,linenBlue);
                  else if(j===1&&s>0)rolled(q,U,h+.18,z-.038,.126,.627,pearl);
                  else {
                     for(let m=-1;m<=1;m++)jar(q,U+m*.191,h+.037,z-.048,.072,.306+.056*cos(m),[ochre,mint,steel][m+1])
                  }
               }
             }
             body(club,X,z,1.738,.678,.901,3.411,'rack103')
          }
          q.panel(x,2.045,z,2.312,4.078,.156,0x345a57,stone);
          body(club,x,z,2.317,.177,0,4.084,'wall103');
          for(let j=0;j<4;j++)q.hoop(x-.076*j,2.795,z-.107-j*.008,.561-j*.047,.019,j===1?led:brass,j===1?lit:bronze,'z',44);
          letters(q.parent,x,1.966,z-.099,'弦月运动馆','C R E S C E N T   M O T I O N',1.982,PI);
          ring(q,x,3.301,2.208,3.113,.807,.072,brass);
          for(let s of twins)q.pole([x+s*2.976,3.37,2.205],[x+s*2.976,4.777,2.205],.019,brass,bronze,6);
          fold(1.656,-3.973,1.532,-1.187,2.93,taupe,.291);
          // Keyed changing-room lockers with inset cedar doors, a vent,
          // wrist straps and a rail of clean towels on the central bench.
          const l=-6.703;
          q.panel(l,1.414,-5.432,3.532,2.817,.621,pine,walnut);
          obstacle(l,-5.424,3.594,.742,2.856,'locker103');
          for(let k=-2;k<=2;k++){
             const U=l+k*.682;
             for(let row=0;row<2;row++){
                const h=.739+1.374*row;
                q.panel(U,h,-5.113,.648,1.328,.062,wood,walnut);
                q.panel(U+.213,h-.045,-5.074,.143,.231,.032,graphite,bronze);
                q.pole([U+.213,h-.049,-5.053],[U+.213,h-.049,-5.024],.039,brass,bronze,10);
                if((row+k)%2===0)q.hoop(U+.214,h-.122,-5.016,.061,.009,coral,linen,'z',10);
                for(let j=-1;j<=1;j++)q.panel(U,h+.448+j*.047,-5.079,.265,.019,.006,pine,plain)
             }
          }
          q.panel(l,2.839,-5.349,3.593,.071,.863,wood,walnut);
          q.panel(l,2.792,-5.006,3.319,.024,.065,led,lit);
          lowBench(r,-6.837,-4.173,2.813,green);
          for(let j=-1;j<=1;j++)rolled(q,-6.837+.823*j,.722,-4.169,.124,.717,j?paper:mint);
          slattedFloor(q,3.963,y,-3.374,4.1,2.998);
          cabinet(4.01,-5.773,3.896,.652,1.017,wood,4);
          for(let j=-1;j<=1;j++){
            const X=4.01+1.213*j;
            if(!j)sprig(q,X,1.017,-5.726,1.57);else teaService(q,X,1.017,-5.726)
          }
       }else if(i===1){
          const x=.179,z=-2.479;
          slattedFloor(q,-3.166,y,-2.477,10.973,4.282,27);
          // The live timing dial sits on a padded twin wall with six
          // receipt lamps. Its lower arc stays free for the moving needle.
          for(let s of twins){
             const u=x+s*2.056;
             q.panel(u,y+1.698,z-.17,1.138,3.356,.312,s<0?0x759391:pine,linen);
             for(let j=-2;j<=2;j++)q.panel(u+j*.186,y+1.692,z+.013,.044,3.197,.076,wood,walnut);
             q.panel(u-s*.516,y+1.763,z+.033,.027,2.979,.041,led,lit);
             obstacle(u,z-.162,1.131,.43,3.418,'timing103')
          }
          card(q,x,y+.388,z+.106,2.076,.434,0,'浪峰平衡  ·  六次','C A T C H    T H E    W A V E',pine);
          q.panel(x,y+3.445,z,5.34,.153,.493,wood,walnut);
          q.panel(x,y+3.356,z+.156,5.153,.023,.071,led,lit);
          body(club,x,z,5.349,.487,y+3.344,y+3.529,'beam');
          for(let s of twins)for(let j=0;j<3;j++){
             const radius=.751+j*.231;
             const p=a=>[x+radius*sin(a),y+.023,z+2.013+radius*cos(a)];
             for(let k=0;k<17;k++){
                const a=(k+.12)/17*.988*s,d=(k+.95)/17*.988*s;
                q.pole(p(a),p(d),.012,j===1?fog:brass,bronze,4)
             }
          }
          cycle(r,-4.454,-2.822,true);cycle(r,-5.371,-2.203,false);
          fold(-2.745,-3.318,-2.852,-1.221,2.831,linenBlue,.177);
          fold(2.987,-3.478,3.252,-.519,2.965,0x759c90,.232);
          cabinet(5.568,-3.239,3.326,.766,.601,pine,3);
          for(let j=0;j<3;j++){
             const h=y+.891+j*.55;
             q.panel(5.563,h,-3.233,3.302,.067,.724,steel,bronze);
             for(let k of twins)q.panel(5.57+k*1.571,h+.203,-3.377,.071,.463,.349,graphite,bronze);
             for(let k=-2;k<=2;k++){
               const u=5.56+.569*k,z=-3.224,r=.103+.013*j;
               q.pole([u,h+.155,z-.254],[u,h+.155,z+.254],.034,steel,bronze,8);
               for(let d of twins)q.pole([u,h+.155,z+d*.142],[u,h+.155,z+d*.243],r,[0x548477,sea,graphite][j],linen,10)
             }
          }
          body(club,5.568,-3.239,3.337,.784,y+.601,y+2.465,'rack103');
          rug(-4.129,3.517,4.682,2.156,0x899fa4);
       }else if(i===2){
          const x=-.587;
          // Separate the three stretching lanes without interrupting the
          // seaward side or their shared entry strip at z=0.
          slattedFloor(q,x,y,2.004,9.662,4.512,30);
          for(let s of twins){
             const u=x+s*1.562;
             fold(u,.719,u+s*.134,3.893,2.629,s>0?0xb9c6bf:0xd3bba2,-s*.235);
             q.panel(u,y+2.649,2.279,.172,.091,3.472,wood,walnut);
             for(let f of twins)q.pole([u,y+2.646,2.298+1.28*f],[u,y+3.966,2.298+1.28*f],.019,brass,bronze,7)
          }
          for(let j=0;j<3;j++){
             const u=x+3.123*(j-1),c=[teal,sea,leather][j];
             for(let s of twins){
                q.panel(u+s*.503,y+.054,1.954,.015,.006,2.302,paper,linen);
                for(let k=0;k<4;k++)q.panel(u,y+.053,1.958+s*(.958+.039*k),1.018,.006,.009,k===1?paper:brass,linen)
             }
             rolled(q,u,y+.202,1.064,.151,.932,[sand,paper,fog][j]);
             round(q,u+.9,y+.019,2.974,.547,.735,.17,.101,wood,walnut,3);
             round(q,u+.9,y+.19,2.974,.571,.754,.031,.111,paper,stone,3);
             for(let k=0;k<2;k++)round(q,u+.901,y+.222+.124*k,3.111,.368,.271,.123,.039,k?taupe:ochre,linen,3);
             jar(q,u+.9,y+.222,2.817,.089,.357,c);
             obstacle(u+.9,2.974,.578,.766,.593,'blocks103');
             ring(q,u,y+3.184,1.871,.642,1.237,.038,wood);
             for(let s of twins)q.pole([u,y+3.28,1.871+1.216*s],[u,y+3.951,1.871+1.216*s],.014,brass,bronze,6)
          }
          for(let s of twins){
             const u=x+s*3.939;
             q.panel(u,y+1.564,4.579,1.894,3.101,.064,0xb1c9ba,linen);
             q.panel(u,y+3.127,4.533,2.126,.078,.309,wood,walnut);
             body(club,u,4.493,2.152,.263,y,y+3.173,'lining103')
          }
          cabinet(-6.131,-4.338,2.071,.573,.786,wood,2);
          towels(q,-5.675,y+.787,-4.33,4,pearl);sprig(q,-6.718,y+.787,-4.357,1.271)
       }else if(i===3){
          // Each display has its own labelled wall, with a clear strip
          // between the stand and the back of the individual price tags.
          const titles=['海岸防护','面镜与脚蹼','干袋与补给','浅海装备'];
          for(let j=0;j<4;j++){
             const u=-4.29+j*2.002,z=-3.741;
             arch(u,z,1.867,3.673,j%2?0x628685:0xd8d1be);
             card(q,u,y+2.592,z+.128,1.555,.371,0,titles[j],['SUN   CARE','SNORKEL','FIELD   KIT','AQUATICS'][j],j%2?graphite:pine);
             q.panel(u,y+.585,z+.163,1.621,1.164,.318,wood,walnut);
             q.panel(u,y+1.197,z+.18,1.723,.063,.381,steel,bronze);
             body(club,u,z+.235,1.731,.446,y,y+1.234,'case103');
             if(j===1||j===3){
                fins(q,u-.358,y+1.293,z+.166,j===1?mint:ochre);
                fins(q,u+.368,y+1.293,z+.166,j===1?ochre:linenBlue)
             }else if(j===0){
                for(let k=-2;k<=2;k++)jar(q,u+.277*k,y+1.233,z+.188,.101,.347+.101*cos(2.41*k),k%2?red:mint);
                q.panel(u,y+1.914,z+.114,1.461,.067,.281,wood,walnut);
                for(let k of twins)towels(q,u+.382*k,y+1.951,z+.127,3,k===1?paper:linenBlue)
             }else{
                for(let k=-1;k<=1;k++){
                   let a=u+k*.436;
                   spin(q,a,y+1.23,z+.212,[[.131,0],[.17,.054],[.154,.588],[.104,.648]],k?0xb46b43:graphite,linen,12);
                   q.panel(a,y+1.901,z+.211,.351,.079,.094,graphite,bronze);
                   q.hoop(a,y+1.976,z+.224,.071,.011,brass,bronze,'z',10)
                }
             }
             ring(q,u,y+3.078,-2.119,.784,.463,.042,brass);
             for(let k of twins)q.pole([u+.759*k,y+3.166,-2.119],[u+.759*k,y+3.95,-2.119],.014,steel,bronze,5)
          }
          fold(3.349,-3.592,3.626,.028,2.86,0x8eadad,-.218);
          lowBench(r,-1.389,3.184,4.507,mint);
          towels(q,-3.032,y+.589,3.19,3,pearl);
          const U=5.075;
          for(let s of twins)q.disc(U+.776*s,y+1.166,-2.027,.042,2.332,brass,bronze,8);
          q.pole([U-.831,y+2.302,-2.027],[U+.831,y+2.302,-2.027],.031,brass,bronze,8);
          for(let s of twins)dryKit(q,U+.391*s,y+.835,-2.027,s===1?mint:ochre);
          obstacle(U,-2.027,1.727,.422,2.355,'dry103')
       }else if(i===4){
          // Two hand-wash niches flank the spa attendant at the centre.
          for(let s of twins){
             const u=-1.139+s*1.803,z=-4.176;
             arch(u,z-.389,1.505,3.338,s>0?0xe6d2b7:0x91aba6);
             q.pole([u,y+2.152,z-.212],[u,y+2.152,z-.182],.591,0x899fa1,bronze,32);
             q.hoop(u,y+2.152,z-.159,.601,.032,brass,bronze,'z',34);
             q.hoop(u,y+2.152,z-.143,.639,.014,led,lit,'z',36);
             cabinet(u,z,1.337,.671,.836,wood,2);
             spin(q,u,y+.842,z+.094,[[.164,0],[.268,.066],[.301,.195],[.292,.228],[.247,.217],[.198,.118],[.028,.054]],pearl,stone,22);
             q.pipe([[u+.194,y+.841,z-.146],[u+.194,y+1.371,z-.137],[u+.069,y+1.453,z+.028],[u+.043,y+1.357,z+.086]],.026,brass,bronze,7,10);
             jar(q,u-.493,y+.836,z,.065,.212,green);
          }
          q.panel(-1.139,y+1.58,-4.753,1.855,3.143,.126,pine,walnut);
          obstacle(-1.139,-4.753,1.893,.203,3.177,'spa103');
          card(q,-1.139,y+2.541,-4.627,1.716,.489,0,'弦月水疗','S P A   /   0 5',pine);
          q.panel(-1.139,y+2.898,-4.62,1.892,.082,.278,wood,walnut);
          q.panel(-1.139,y+2.845,-4.553,1.71,.03,.083,led,lit);
          for(let j of twins){
             const X=-1.139+.611*j;
             q.panel(X,y+1.837,-4.566,.442,.067,.316,brass,bronze);
             for(let k of twins)jar(q,X+.113*k,y+1.871,-4.571,.072,.267+.054*k,k===1?green:ochre)
          }
          fold(1.689,-3.932,1.825,-.721,2.899,0xaabeb2,.349);
          rug(-2.192,2.314,4.038,2.418,0xb9a58b);
          round(q,-2.176,y+.023,1.487,1.603,.79,.385,.283,wood,walnut,4);
          round(q,-2.176,y+.405,1.487,1.639,.833,.064,.298,pearl,stone,4);
          teaService(q,-2.177,y+.472,1.477);
          obstacle(-2.176,1.487,1.65,.847,.658,'table');
          fold(.091,1.28,.223,3.788,2.56,0xe2d1b6,-.238);
          ring(q,-1.141,y+3.088,-2.953,2.416,.543,.051,brass);
          for(let s of twins)q.pole([-1.141+s*2.372,y+3.167,-2.953],[-1.141+s*2.372,y+3.957,-2.953],.014,brass,bronze,6)
       }else{
          for(let j=0;j<3;j++){
             const x=-4.857+j*3.336;
             rolled(q,x,y+.614,3.721,.119,.642,paper);
             const strip=(k,u,h,c,mat)=>q.face([x+k,y+h,3.259],[x+k,y+h,3.973],[x+k+u,y+h,3.973],[x+k+u,y+h,3.259],c,mat);
             const tint=[0x699989,0x6e8c9b,0xba896f][j];
             strip(-.786,1.572,.502,tint,linen);
             for(let s of twins){
                strip(s*.586,.036,.506,paper,linen);
                strip(s*.654,.013,.506,paper,linen);
                q.face([x+s*.783,y+.502,3.259],[x+s*.848,y+.405,3.259],[x+s*.848,y+.405,3.973],[x+s*.783,y+.502,3.973],tint,linen);
                for(let a=0;a<9;a++)q.pole([x+s*.847,y+.405,3.286+a*.081],[x+s*.865,y+.342,3.288+a*.081],.006,paper,linen,4)
             }
             for(let s of twins)q.panel(x+s*.714,y+.502,3.226,.049,.011,1.698,0xd2b995,linen);
             const U=x-.1+(j===0?-1:1)*1.346;
             q.disc(U,y+.291,2.318,.104,.546,brass,bronze,9);
             q.disc(U,y+.56,2.318,.377,.056,wood,walnut,22);
             q.disc(U,y+.038,2.318,.246,.073,brass,bronze,14);
             obstacle(U,2.318,.762,.762,.643,'table');
             if(j===1)folded(q,U,y+.59,2.319,green);
             else {jar(q,U-.112,y+.589,2.318,.068,.284,green);coffee(q,U+.111,y+.589,2.32)}
          }
          fold(-8.212,-2.865,-8.016,-.143,2.241,0xb8ccc1,.229);
          cabinet(-5.607,-1.358,2.599,.697,.981,wood,3);
          for(let k=0;k<3;k++)rolled(q,-6.419+.788*k,y+1.121,-1.362,.135,.714,k===1?mint:pearl);
          pendant(q,-1.927,y+3.172,-2.061,.816,.386)
       }
       shade.end()
    }
    for(let i=0;i<6;i++)training(room(club,i),i);

    // These prints are original small-format pieces drawn at the scale of
    // the frame. No remote image, off-screen slideshow or static price list.
    const papers=new Map();
    function edition(q,x,y,z,w,h,a,kind){
       const [cn,en,bg,fg,mark]=[
          ['鲸过月湾','MOONLIT   PASSAGE','#1e3846','#efd7a1','#98c4c5'],
          ['岬角水道','HARBOUR   SURVEY','#e3d7b6','#305963','#b35f39'],
          ['棕影 · 镜头','OPTICAL   BENCH','#243b45','#ebdec2','#cb8659'],
          ['海风邮社','COASTAL   POST','#eedcb6','#334a4e','#ab4e3c'],
          ['海棠花谱','BOTANICAL   NOTES','#e9dcbf','#325a4f','#b94f42']
       ][kind];
       if(!papers.has(kind)){
          const tex=R8.canvasTexture(512,336,p=>{
             const line=(pts,c,weight=1,fill=false)=>{
                p.beginPath();p.moveTo(...pts[0]);
                for(let pt of pts.slice(1))pt.length===2?p.lineTo(...pt):p.bezierCurveTo(...pt);
                if(fill){p.fillStyle=c;p.fill()}else{p.lineWidth=weight;p.strokeStyle=c;p.stroke()}
             };
             const circle=(u,v,r,c,fill=false)=>{
                p.beginPath();p.arc(u,v,r,0,TAU);if(fill){p.fillStyle=c;p.fill()}else{p.lineWidth=1.6;p.strokeStyle=c;p.stroke()}
             };
             p.fillStyle=bg;p.fillRect(0,0,512,336);p.strokeStyle=fg;p.lineWidth=2;p.strokeRect(13,13,486,310);
             p.save();p.translate(255,137);
             if(kind===0){
                circle(98,-26,73,fg,true);
                for(let j=0;j<8;j++)line([[-218,68+j*5],[-67,127+j,45,19+j*9,217,77+j*4]],j%2?fg:mark,1.83);
                line([[-172,35],[-126,-28,7,-97,105,16],[112,25,117,22,126,11],[136,-2,167,1,182,4],[157,18,157,30,127,28],[149,37,156,58,138,64],[127,48,117,51,111,35],[54,-2,-16,46,-92,57],[-142,62,-171,49,-172,35]],mark,0,true);
                circle(-143,32,3,bg,true);
                for(let j=0;j<5;j++)line([[-151,42+j],[-104,68+j,-55,17+j*4,-31,18+j*4]],bg,1.36)
             }else if(kind===1){
                for(let i=-5;i<=5;i++)line([[i*38,-101],[i*38,101]],fg,.45);
                for(let i=-2;i<=2;i++)line([[-222,i*41],[222,i*41]],fg,.45);
                for(let k=0;k<5;k++){
                   const P=[];
                   for(let j=0;j<=128;j++){
                      const a=j*PI/64,r=1+.193*sin(3*a+1)+.098*cos(6*a-.2)+.039*cos(11*a);
                      P.push([-67+(67+k*11)*cos(a)*r,(41+k*8)*sin(a)*r])
                   }
                   line(P,fg,k===0?2:1,k===0)
                }
                const trail=[[-207,-47],[-132,-73],[3,-59],[78,-16],[120,66],[209,84]];
                line(trail,mark,2.3);for(let pt of trail)circle(...pt,5,mark,true);
                p.translate(163,-44);
                circle(0,0,39,fg);for(let i=0;i<8;i++){line([[0,0],[0,-51],[7,-7]],fg,1,true);p.rotate(PI/4)}
             }else if(kind===2){
                for(let s of twins){for(let k=0;k<9;k++)line([[s*(121+k*9),-79],[s*(121+k*9),79]],k%3?fg:mark,1+k*.28)}
                for(let r of [104,99,84,71,49,37])circle(0,0,r,fg);
                for(let i=0;i<60;i++){
                   line([[0,-97],[0,i%5?-92:-87]],fg,1.5);
                   if(!(i%6))line([[0,-37],[21,-41,49,-57,48,-65]],mark,3);
                   p.rotate(PI/30)
                }
                circle(-9,-12,8,mark,true)
             }else if(kind===3){
                for(let i=0;i<18;i++){
                   let u=i*24-208;
                   line([[u,-103],[u+11,-103],[u+20,-89],[u+9,-89]],i%2?fg:mark,0,true)
                }
                line([[-184,60],[-121,12,-71,41,-48,-24],[-20,-69,28,39,107,61]],fg,0,true);
                line([[-61,41],[-56,-50],[-35,-50],[-25,54]],bg,1,true);
                line([[-72,-47],[-42,-77],[-23,-47]],mark,1,true);
                for(let i=0;i<6;i++)line([[-214,68+6*i],[-100,48+6*i,39,93+6*i,119,65+6*i]],mark,1.7);
                circle(116,1,57,mark);circle(116,1,51,mark);
                for(let j=-3;j<=3;j++)line([[77,j*7],[132,j*7-13,179,j*7+18,211,j*7]],mark,1.3);
                write(p,'POST',87,-27,19,mark)
             }else{
                for(let j=-2;j<=2;j++){
                   p.save();p.translate(j*66,abs(j)*11);p.rotate(.241*j);
                   line([[0,98],[-13,69,18,9,2,-31]],fg,3);
                   for(let s of twins)line([[0,69],[s*10,32,s*24,21,s*51,20],[s*38,45,s*21,54,0,69]],fg,1,true);
                   p.translate(2,-43);
                   for(let k=0;k<6;k++){line([[0,0],[-36,-21,-3,-63,8,-26],[12,-9,7,-6,0,0]],mark,1,true);p.rotate(PI/3)}
                   circle(0,0,7,bg,true);p.restore()
                }
             }
             p.restore();write(p,cn,30,299,27,fg,202);write(p,en,243,298,16,fg,227);
             HarborStudio103.paper(p,512,336,500+kind,650)
          },cn+' · 印制样张');
          papers.set(kind,tex)
       }
       q.panel(x,y,z,w+.086,h+.092,.072,brass,bronze,0,[0,a,0]);
       R8.printOn(q.parent,papers.get(kind),x+.044*sin(a),y,z+.044*cos(a),w,h,a,false)
    }
    function books(q,x,y,z,num,first=0){
       const colors=[paper,0xbe714e,0x547783,0x3f4e43,0xe3c091,0xb3cabc];
       let u=x-.078*(num-1);
       for(let j=0;j<num;j++){
          const h=.316+.178*hash(j,first),w=.113+.038*hash(first,j+19),c=colors[(j+first)%colors.length];
          q.panel(u,y+h*.5,z,w,h,.283,c,linen);
          q.panel(u,y+h*.75,z+.145,w*.74,.021,.009,c===paper?pine:paper,plain);
          q.panel(u,y+.052,z+.146,w*.881,.011,.009,brass,bronze);
          u+=.156
       }
    }
    function albumShelf(r,x,z,w,first=0){
       const {q,y,obstacle}=r;
       q.panel(x,y+1.368,z-.176,w,2.735,.109,pine,walnut);
       for(let s of twins)q.panel(x+s*(w/2-.044),y+1.369,z,.084,2.788,.518,wood,walnut);
       for(let i=0;i<5;i++){
          const h=y+.142+i*.628;
          q.panel(x,h,z,w-.062,.066,.518,wood,walnut);
          if(i)q.panel(x,h-.045,z+.166,w-.158,.019,.053,led,lit);
          if(i===4)break;
          const N=Math.floor((w-.293)/.156);
          if(i===2){
             books(q,x-w*.231,h+.034,z+.023,Math.floor(N*.42),i+first);
             for(let k=0;k<4;k++)folded(q,x+w*.262,h+.034+k*.046,z-.021,k%2?sea:paper)
          }else books(q,x,h+.034,z+.027,N,i+first)
       }
       obstacle(x,z,w,.538,2.772)
    }
    function reel(q,x,y,z,r){
       q.pole([x,y,z-.069],[x,y,z+.069],.89*r,graphite,bronze,24);
       for(let s of twins){
          q.pole([x,y,z+s*.074],[x,y,z+s*.085],r,steel,bronze,24);
          for(let j=0;j<5;j++){
             const a=TAU*j/5,u=x+.601*r*cos(a),v=y+.601*r*sin(a);
             q.pole([u,v,z+s*.084],[u,v,z+s*.089],r*.221,graphite,bronze,11)
          }
          q.pole([x,y,z+s*.087],[x,y,z+s*.101],r*.172,brass,bronze,10)
       }
    }
    function projector(q,x,y,z){
       if(palm45)return palm45.archive(q,x,y,z);
       q.panel(x,y+.048,z,1.213,.534,.092,graphite,bronze);
       for(let s of twins){
          q.panel(x+s*.397,y+.153,z,.121,.128,.411,steel,bronze);
          q.pole([x+s*.246,y+.648,z],[x+s*.502,y+1.041,z],.039,brass,bronze,8);
          reel(q,x+s*.502,y+1.041,z,.365)
       }
       q.panel(x,y+.456,z,1.025,.571,.355,pine,bronze);
       for(let j=0;j<6;j++)q.panel(x-.385+.061*j,y+.457,z+.183,.027,.306,.015,graphite,bronze);
       for(let j=0;j<3;j++)q.pole([x+.524+j*.091,y+.484,z],[x+.634+j*.091,y+.484,z],.147-.02*(j%2),j%2?brass:graphite,bronze,18);
       q.pole([x+.831,y+.484,z],[x+.838,y+.484,z],.114,linenBlue,lowE,18);
       for(let j=0;j<2;j++)q.pole([x+.216+j*.162,y+.478,z+.168],[x+.216+j*.162,y+.478,z+.241],.054,brass,bronze,12)
    }

    function pictures(r,i){
       const {q,y,fold,cabinet,rug,obstacle,shade}=r,u=-9.947-.352*i;
       palm45?.pictures(film,i,r,u);
       if(!i){
          // Art-deco sconces stop behind the proscenium and leave the
          // optical path of the silent short clear.
          for(let s of twins)for(let j=0;j<4;j++){
             const x=5.514+j*2.773,z=s*4.002;
             q.panel(x,2.388,z,.374,.986,.093,brass,bronze);
             for(let k of [-1,0,1])q.disc(x+k*.104,2.401,z-s*.081,.034,.721-.166*abs(k),led,lit,9);
             for(let k of twins)q.panel(x,2.382+k*.469,z-s*.077,.415,.056,.119,graphite,bronze)
          }
          cabinet(-13.912,-3.794,3.957,.674,.814,leather,4);
          projector(q,-14.977,.817,-3.823);
          edition(q,-13.112,1.737,-3.868,1.653,1.089,0,0);
          q.panel(-13.112,1.291,-3.956,1.653,.962,.12,wood,walnut);
          body(film,-13.913,-3.794,3.972,.669,.816,2.379,'show103');
          rug(-15.041,.931,5.285,4.746,0x7e5c53);
          fold(-11.413,.814,-11.889,3.869,3.839,0xa68871,-.264);
          cabinet(-5.738,3.947,2.858,.616,.947,pine,3,-1);
          for(let j=0;j<3;j++)reel(q,-6.567+j*.866,1.344,3.942,.393);
          body(film,-5.738,3.94,2.892,.595,.946,1.758,'show103')
       }else if(i===1){
          // Bookcase ends frame the sale shelves, leaving the guide's
          // original position between the till and the rear picture.
          for(let j of twins){
             const x=u-.548+j*2.213;
             albumShelf(r,x,-2.204,1.034,j+1);
             for(let k=0;k<2;k++){
                const U=u-.548+j*(5.539+.127*k);
                folded(q,U,y+.779,-1.971,k?pine:red)
             }
          }
          albumShelf(r,-18.482,-1.687,1.513,3);
          rug(-13.94,.519,6.106,2.467,0xb79c7c);
          lowBench(r,-15.376,2.886,4.452,green);
          for(let j=0;j<3;j++)folded(q,-17.007,y+.583+.051*j,2.861,j%2?ochre:mint);
          for(let j=0;j<3;j++){
             const x=3.908+j*5.734;
             for(let s of twins){
                q.disc(x+s*1.878,y+1.483,-3.785,.049,2.966,brass,bronze,7);
                body(film,x+s*1.878,-3.785,.118,.118,y,y+3.026,'mast103');
                q.pole([x+s*1.878,y+2.957,-3.785],[x+s*1.878,y+2.717,-.723],.038,steel,bronze,7)
             }
             for(let k=0;k<20;k++){
                const p=(a,t)=>[x+(a/20-.5)*3.811,y+2.967-t*.247-.116*sin(t*PI)-.041*sin(a*PI*.5),-3.789+t*3.103];
                for(let d=0;d<5;d++)q.face(p(k,d/5),p(k+1,d/5),p(k+1,(d+1)/5),p(k,(d+1)/5),k%4<2?paper:0x9db2ad,linen)
             }
             body(film,x,-2.241,3.791,3.121,y+2.62,y+3.089,'shade');
             pendant(q,x,y+2.701,-1.842,.389,.244)
          }
       }else if(i===2){
          // A tilted chart-reading station and real drafting instruments
          // make the cove an atlas room rather than a second print shop.
          const x=u-4.164,z=2.669;
          cabinet(x,z,3.586,.833,.876,wood,4,-1);
          edition(q,x,y+1.862,z+.013,2.406,1.578,PI,1);
          for(let s of twins)q.panel(x+s*1.112,y+1.743,z+.12,.066,1.813,.077,brass,bronze);
          body(film,x,z,2.531,.364,y+.854,y+2.749,'atlas103');
          for(let k=0;k<4;k++){
             q.pole([x-.614,y+.943+.025*k,z-.133],[x+.552,y+.943+.025*k,z-.131],.034,k%2?paper:ochre,linen,9)
          }
          q.disc(x-1.426,y+.891,z,.227,.053,brass,bronze,24);
          q.disc(x-1.426,y+.931,z,.201,.031,pearl,stone,24);
          for(let s of twins)q.panel(x-1.426+s*.082,y+.957,z,.163,.012,.039,s===1?red:pine,bronze);
          for(let j=0;j<3;j++){
             const X=u-5.013+j*4.465;
             card(q,X,y+.437,-1.818,1.89,.391,0,['西港岩礁','南岬水道','东海岸'][j],['WEST REEF','SOUTH PASS','EAST SHORE'][j],pine)
          }
          fold(u-7.251,-2.886,u-7.539,1.413,2.899,linenBlue,-.291);
          rug(u-.917,.724,5.043,2.784,0x759293);
          lowBench(r,u-.939,2.743,2.468,sea)
       }else if(i===3){
          const x=u-.548;
          // A second screening room uses the same hand-drawn live reel.
          rug(x,1.156,4.561,2.967,0x7e5146);
          if(!palm45)sofa(film,q,x-.373,y,2.946,3.009,0x944f4b,-1);
          for(let s of twins){
             const X=x+s*2.041;
             fold(X,-3.024,X,-.61,3.328,0x7c4741,-s*.172)
          }
          cabinet(u-6.177,1.236,2.364,.789,.778,pine,2,-1);
          projector(q,u-6.259,y+.782,1.288);
          body(film,u-6.177,1.236,2.387,.792,y+.772,y+2.19,'show103')
       }else if(i===4){
          // Index patches surround the live optical trial at three
          // focal lengths. The full camera field stays clear.
          const x=u-5.013;
          rug(x,-.664,4.061,2.344,0x859595);
          if(!palm45)for(let s of twins){
             q.panel(x+s*1.476,y+1.827,-2.084,.124,2.29,.116,graphite,bronze);
             for(let j=0;j<11;j++)q.panel(x+s*1.476,y+.954+j*.175,-2.018,.113,.086,.019,j%2?pearl:0x222a2e,plain)
          }
          if(!palm45)card(q,x,y+.471,-1.831,2.239,.397,0,'广角　标准　长焦','71°    /    45°    /    24°',graphite);
          const X=u-3.523;
          cabinet(X,2.948,3.12,.85,.883,graphite,3,-1);
          edition(q,X,y+1.973,3.131,2.36,1.549,PI,2);
          q.panel(X,y+1.811,3.231,2.406,1.894,.113,pine,walnut);
          body(film,X,3.196,2.441,.239,y+.874,y+2.822,'show103');
          if(!palm45)for(let j=-2;j<=2;j++){
             const h=.266+.167*cos(j*2);
             q.disc(X+j*.502,y+.891+h*.5,2.832,.134,h,graphite,bronze,14);
             q.disc(X+j*.502,y+.887+h,2.832,.149,.043,brass,bronze,14);
             q.disc(X+j*.502,y+.91+h,2.832,.113,.016,sea,lowE,14)
          }
       }else if(i===5){
          const x=u-4.471;
          cabinet(x,-3.399,3.92,.721,.962,leather,4);
          teaService(q,x-.741,y+.965,-3.394);
          for(let k=0;k<2;k++){
             const h=y+1.518+k*.679;
             q.panel(x,h,-3.533,3.883,.071,.433,wood,walnut);
             q.panel(x,h-.046,-3.386,3.719,.021,.041,led,lit);
             palm45?.teaJars(q,x,h+.039,-3.507,k);
             for(let l=-4;l<=4;l++)if(!palm45||abs(l)>=2)jar(q,x+l*.391,h+.039,-3.507,.128,.32+.083*cos(k+l),[mint,ochre,pine][(l+4+k)%3])
          }
          q.panel(x,y+1.907,-3.783,3.952,2.037,.123,pine,walnut);
          body(film,x,-3.641,3.969,.526,y+.954,y+2.947,'rack103');
          sprig(q,x+1.147,y+.965,-3.401,1.294);
          card(q,x,y+2.806,-3.633,2.107,.403,0,'临港茶间','HARBOUR   TEA',pine);
          fold(u-6.721,-3.166,u-6.908,.618,2.874,0xd8cab0,.244);
          ring(q,u-3.741,y+2.602,-.599,1.121,.557,.039,brass);
          for(let k of twins)q.pole([u-3.741+1.099*k,y+2.691,-.599],[u-3.741+1.099*k,y+3.985,-.599],.012,brass,bronze,6)
       }else if(i===6){
          albumShelf(r,u-4.863,-3.238,3.555,1);
          q.panel(u-2.194,y+1.742,2.972,3.509,2.921,.13,pine,walnut);
          if(palm45)palm45.boards(film,q,u-2.194,y+1.872,2.866);else edition(q,u-2.194,y+1.872,2.866,3.152,2.056,PI,0);
          q.panel(u-2.194,y+.161,2.967,3.507,.321,.416,wood,walnut);
          obstacle(u-2.194,2.968,3.539,.424,3.211,'poster103');
          fold(u-6.55,-2.969,u-6.391,1.224,2.912,0xacbaba,-.313);

       }else{
          rug(u-2.063,-1.189,4.721,2.912,0x8c9e90);
          cabinet(u+1.934,-2.814,2.678,.688,.84,pine,3);
          teaService(q,u+1.319,y+.84,-2.812);readingLight(q,u+2.967,y+.842,-2.845,pearl);
          fold(u-5.832,-2.652,u-5.913,.416,2.582,0xc5ae8a,-.217);
          for(let s of twins){
             const X=u-2.39+2.76*s;
             q.disc(X,y+.26,-1.51,.293,.518,wood,walnut,16);
             q.disc(X,y+.532,-1.51,.324,.047,pearl,stone,18);
             obstacle(X,-1.51,.646,.646,.566,'table');
             if(s<0)coffee(q,X,y+.562,-1.503);else folded(q,X,y+.562,-1.503,pine)
          }
          for(let j=0;j<3;j++)pendant(q,u-3.216+j*1.684,y+3.215,-1.419,.922,.277)
       }
       shade.end()
    }
    for(let i=0;i<8;i++)pictures(room(film,i),i);

    function postal(r,i){
       const {q,y,fold,obstacle,rug,cabinet,shade}=r;
       // Folded, overlapping envelopes, with flap, seal, address and stamp.
       function mail(x,h,z,c,tall=false){
          q.panel(x,h,z,.349,.218,.016,c,linen);
          for(let k of twins)q.pole([x+.168*k,h+.103,z+.012],[x,h-.031,z+.012],.0042,taupe,plain,4);
          q.pole([x,h-.038,z+.014],[x,h-.038,z+.029],.028,red,plain,10);
          q.panel(x+.126,h+.058,z+.011,.046,.058,.012,tall?teal:ochre,plain)
       }
       if(i===0){
          // Writing niche in the unused west window; preserve the
          // pedestrian link immediately in front of the postal counter.
          rug(-3.343,-.145,6.277,1.446,0xb59c7f);
          cabinet(-4.617,3.249,3.964,.827,.842,wood,5,-1);
          for(let k of twins){
             const x=-4.614+k*1.188;
             folded(q,x,.846,3.133,k>0?green:red);
             readingLight(q,x-k*.38,.845,3.312,pearl)
          }
          edition(q,-4.62,1.919,3.708,2.415,1.578,PI,3);
          for(let j of twins)q.panel(-4.62+j*1.125,1.342,3.796,.061,2.682,.129,brass,bronze);
          body(post,-4.617,3.77,2.586,.246,.806,2.79,'letter103');
          for(let i=0;i<3;i++){
             const x=-6.109+i*.628;
             q.panel(x,1.174,-3.835,.55,.231,.49,0x956643,walnut);
             for(let k=0;k<4;k++)mail(x+.031*sin(k+.3*i),1.286+.021*k,-3.637-.065*k,k%2?pearl:sand,k%2===0)
          }
          q.panel(-5.478,1.03,-3.83,1.938,.076,.487,wood,walnut);
          for(let j of twins)q.panel(-5.478+j*.815,.516,-3.866,.073,1.033,.398,brass,bronze);
          obstacle(-5.478,-3.83,1.971,.51,1.421,'mail103');
          // Clover brass stamp wheel and labelled collection slot.
          q.disc(-.913,1.029,-1.398,.211,.045,brass,bronze,14);
          q.disc(-.913,1.259,-1.398,.02,.451,iron,bronze,8);
          q.disc(-.913,1.328,-1.398,.152,.027,brass,bronze,16);
          for(let k=0;k<5;k++){
             const x=-.913+.135*cos(TAU*k/5),z=-1.398+.135*sin(TAU*k/5);
             q.disc(x,1.328,z,.026,.179,leather,walnut,10);
             q.disc(x,1.245,z,.056,.036,graphite,bronze,9)
          }
          for(let i=0;i<12;i++){
             const x=-6.514+i*.511;
             q.panel(x,3.01,-4.129,.321,.151,.044,graphite,bronze);
          }
          const labels=R8.canvasTexture(960,36,c=>{
             c.font='bold 22px Georgia';c.textAlign='center';c.fillStyle='#ffedc4';
             for(let i=0;i<12;i++)c.fillText(String(i+1).padStart(2,'0'),40+i*80,25)
          },'邮柜 · 分拣编号');
          R8.printOn(q.parent,labels,-3.7035,3.009,-4.096,6.132,.181);
          fold(6.248,1.331,6.217,3.432,2.572,0xc0a990,-.218);
          cabinet(2.509,-3.49,3.224,.58,.718,wood,4);
          for(let j=0;j<3;j++)folded(q,1.743+j*.674,.725,-3.408,[red,teal,sea][j]);
          sprig(q,3.757,.727,-3.477,1.361)
       }else if(i===1){
          rug(-3.191,-.076,4.723,2.477,0xbbae95);
          const x=-2.987,z=-1.498;
          // A press carriage traverses the actual printable area on Q.
          for(let s of twins){
             const u=x+s*1.884;
             q.panel(u,y+1.488,z,.163,2.975,.211,0x355957,bronze);
             q.panel(u,y+1.474,z+.117,.052,2.782,.025,brass,bronze);
             q.panel(u,y+.092,z,.318,.179,.739,iron,bronze);
             obstacle(u,z,.313,.739,2.982,'press103');
             for(let j=0;j<4;j++)q.pole([u,y+.353+j*.739,z+.101],[u,y+.353+j*.739,z+.137],.027,steel,bronze,8)
          }
          q.panel(x,y+2.99,z,3.991,.14,.244,pine,bronze);
          q.panel(x,y+2.897,z+.024,3.358,.025,.071,led,lit);
          q.panel(x,y+.183,z,3.309,.356,.223,leather,walnut);
          cabinet(-6.284,-2.976,2.042,.87,.874,wood,3);
          q.panel(-6.283,y+2.061,-3.527,2.067,2.56,.123,pine,walnut);
          body(post,-6.283,-3.527,2.073,.156,y,y+3.352,'ink103');
          card(q,-6.283,y+3.068,-3.396,1.733,.396,0,'套印　油墨','R I S O   /   I N K',pine);
          for(let j=0;j<3;j++){
             const h=y+.874+j*.624;
             q.panel(-6.284,h,-3.254,2.061,.064,.523,wood,walnut);
             for(let k=-2;k<=2;k++){
                const u=-6.281+k*.341,c=[red,ochre,green,sea,graphite][(k+j+2)%5];
                q.disc(u,h+.194,-3.232,.14,.317,c,plain,12);
                q.disc(u,h+.359,-3.232,.146,.032,steel,bronze,12);
                q.panel(u,h+.194,-3.091,.149,.119,.016,paper,linen);
                q.panel(u,h+.189,-3.078,.088,.037,.016,c,plain)
             }
          }
          edition(q,-6.992,y+1.793,.532,2.414,1.584,PI*.5,3);
          q.panel(-7.081,y+1.46,.531,.086,2.901,2.558,0xb29a77,walnut);
          obstacle(-7.037,.531,.227,2.627,2.91,'wall103');
          cabinet(2.918,-3.318,4.687,.71,.826,pine,5);
          for(let j=0;j<4;j++){
             const u=.928+j*1.049;
             for(let l=0;l<4;l++)folded(q,u,y+.826+l*.045,-3.231,l%2?ochre:red)
          }
          // The three dries hang clear of the sales counter and lift.
          fold(-.44,-3.895,-.341,-1.359,2.917,0xa4b9b0,.149);
          ring(q,-2.992,y+3.37,-1.522,1.917,.644,.051,brass);
          for(let k of twins)q.pole([-2.992+k*1.885,y+3.411,-1.522],[-2.992+k*1.885,y+3.881,-1.522],.017,steel,bronze,7)
       }else{
          fold(-6.456,-2.381,-6.512,1.579,2.274,0xa1b9b2,.143);
          cabinet(.143,-2.797,3.179,.764,.841,wood,3);
          teaService(q,-.49,y+.841,-2.786);
          sprig(q,1.377,y+.847,-2.75,1.238);
          cabinet(-4.339,-2.874,3.127,.639,.887,leather,4);
          for(let i=0;i<3;i++)folded(q,-4.924+i*.589,y+.887,-2.843,i===1?pine:red);
          for(let x of [-4.306,.171]){
             rug(x,.361,3.41,2.174,0xc4ad87);
             pendant(q,x,y+2.814,.281,.457,.344)
          }
          readingLight(q,-5.577,y+.89,-2.871,pearl)
       }
       shade.end()
    }
    for(let i=0;i<3;i++)postal(room(post,i),i);

    function supper(r,i){
       const {q,y,shade}=r;
       if(!i){
          // An individual pass for each stall. Leave both edges of the
          // five original service positions and their printed cards clear.
          for(let j=0;j<3;j++){
             const z=-6.629+j*6.889;
             shade(.388,.026,z,1.632,5.995);
             q.panel(.833,3.457,z,1.676,.083,5.642,wood,walnut);
             for(let k=0;k<12;k++)q.panel(.858,3.377,z+.445*(k-5.5),1.581,.094,.087,k%3?pine:wood,walnut);
             for(let s of twins){
                q.panel(.233,3.324,z+1.518*s,.112,.044,1.836,led,lit);
                const u=z+s*2.639;
                // A copper edge and inset mosaic, on the kitchen wall only.
                for(let l=0;l<5;l++)
                   q.panel(1.464,1.336+l*.362,u,.025,.307,.217,l%2?[mint,pine,leather][j]:paper,stone)
             }
             const P=z+1.538;
             if(j===0){
                // The shaft above the extractor is lined with enamel.
                q.panel(1.507,2.924,P,.241,.878,.756,steel,bronze);
                for(let k=-4;k<=4;k++)q.panel(1.372,2.847+.047*k,P,.015,.016,.514,iron,bronze);
                // Stockpots, lid finials, bowl rack and a suspended pair
                // of actual ladles, mounted clear of the price board.
                q.pole([1.203,1.949,P-.746],[1.203,1.949,P+.706],.018,steel,bronze,8);
                for(let k of twins){
                   const V=P+k*.284;
                   q.pole([1.203,1.877,V],[1.208,1.509,V],.014,steel,bronze,7);
                   q.pole([1.203,1.787,V],[1.203,1.933,V],.026,wood,walnut,8);
                   q.pole([1.203,1.51,V],[1.113,1.453,V],.078,steel,bronze,14);
                   q.hoop(1.203,1.931,V,.045,.009,brass,bronze,'z',12);
                   for(let m of twins)q.pole([1.591,1.077,P+.418*k+.216*m],[1.4,1.077,P+.418*k+.216*m],.021,graphite,bronze,6)
                }
                for(let k=0;k<9;k++)q.panel(1.377,2.191,P-.744+k*.185,.388,.041,.054,graphite,bronze)
             }else if(j===1){
                // Syrup pumps, fluted head, gauge and drip tray.
                q.panel(1.431,2.273,P,.428,.065,1.72,wood,walnut);
                q.panel(1.26,2.219,P,.038,.038,1.658,led,lit);
                for(let l=-2;l<=2;l++){
                   const v=P+.306*l;
                   spin(q,1.438,2.31,v,[[.079,0],[.107,.044],[.109,.319],[.057,.39],[.036,.537]],l%2?0xbf7657:0x7b9463,plain,14);
                   q.disc(1.438,2.88,v,.051,.074,brass,bronze,9);
                   q.panel(1.328,2.522,v,.013,.134,.143,paper,linen);
                   q.pole([1.43,2.905,v],[1.298,2.901,v],.012,brass,bronze,6)
                }
                q.panel(1.482,1.01,P,.42,.049,1.242,iron,bronze);
                for(let l=0;l<18;l++)q.panel(1.356,1.038,P-.527+l*.062,.226,.009,.018,steel,bronze);
                q.pole([1.217,1.514,P],[1.19,1.514,P],.087,brass,bronze,15);
                q.pole([1.189,1.514,P],[1.181,1.514,P],.069,pearl,stone,15);
                q.pole([1.178,1.514,P],[1.174,1.561,P+.016],.008,iron,bronze,6);
                for(let k of twins){
                   const V=P+k*.378;
                   q.pole([1.418,1.625,V],[1.407,1.792,V],.064,brass,bronze,9);
                   for(let l=-1;l<=1;l++)q.pole([1.197,1.485,V+.073*l],[1.16,1.485,V+.073*l],.025,!l?led:steel,!l?lit:bronze,8)
                }
             }else{
                // Two warm decks with rack runners, scales and a peel
                // hung by its leather loop, out of the customer aisle.
                for(let k of twins){
                   const v=P+k*.376;
                   q.pole([1.376,1.357,v+.231],[1.327,1.357,v+.231],.042,brass,bronze,12);
                   q.pole([1.376,1.357,v-.231],[1.327,1.357,v-.231],.042,brass,bronze,12)
                }
                q.panel(1.564,2.266,P,.177,.126,1.387,wood,walnut);
                // Proofing boards sit above the oven, separate from sale stock.
                q.panel(1.416,2.417,P,.432,.061,1.629,wood,walnut);
                for(let a=-1;a<=1;a++){
                   const v=P+.468*a;
                   spin(q,1.421,2.451,v,[[.127,0],[.151,.034],[.142,.148],[.122,.171],[.016,.177]],0xc48e58,walnut,17);
                   for(let t=0;t<4;t++)q.disc(1.422,2.487+t*.032,v,.154,.014,0xe2ba85,linen,18);
                   q.bulb(1.421,2.638,v,.13,.073,.13,0xdfc8a2,linen)
                }
                for(let i=-2;i<=2;i++){
                   const v=P+i*.236;
                   q.panel(1.481,1.829,v,.055,.401,.187,leather,walnut);
                   q.pole([1.48,2.005,v],[1.48,2.238,v],.035,wood,walnut,6);
                   q.hoop(1.48,2.203,v,.049,.008,brass,bronze,'x',10)
                }
             }
             const U=.132,v=z+2.481;
             q.disc(U,1.168,v,.082,.229,[pine,red,leather][j],plain,12);
             for(let j=0;j<7;j++){
                const end=[U+.084*cos(j),1.43+.046*sin(j),v+.089*sin(j)];
                q.pole([U,1.086,v],end,.007,wood,walnut,5)
             }
          }
       }else{
          // Shaded tea bays retain a through aisle on the west. The
          // shades attach to the inner side of the existing dividers.
          for(let j=0;j<3;j++){
             const z=-5.32+6.759*j;
             shade(.523,y+.017,z,1.78,3.334);
             slattedFloor(q,.554,y,z,1.812,4.606,10);
             for(let s of twins){
                const Z=z+2.632*s;
                for(let k=0;k<8;k++)q.panel(.089+k*.224,y+.586,Z-.08*s,.071,1.117,.046,k%3?wood:brass,walnut);
                q.panel(.885,y+1.834,Z-.104*s,1.749,.054,.13,wood,walnut);
                q.panel(.885,y+1.796,Z-.142*s,1.704,.018,.033,led,lit)
             }
             // A lamp and linen roll sit on the unsold back arc.
             q.disc(.967,y+.772,z,.095,.033,brass,bronze,10);
             q.disc(.967,y+.883,z,.013,.206,brass,bronze,7);
             spin(q,.967,y+.951,z,[[.114,0],[.109,.039],[.073,.127],[.009,.133]],j===1?coral:green,linen,13);
             q.disc(.967,y+.953,z,.113,.014,led,lit,12);
             for(let s of twins)q.panel(.724,y+.775,z+s*.451,.238,.036,.078,paper,linen);
             for(let l=0;l<4;l++){
                const x=1.446+.143*cos(l*1.634),Z=z+1.472+l*.328;
                stem(q,x,y+.401,Z,.418+.19*sin(l+j),j+l,j===1?rose:pearl)
             }
          }
       }
       shade.end()
    }
    for(let i=0;i<2;i++)supper(room(diner,i),i);
    function conservatory(r,i){
       const {q,y,fold,obstacle,cabinet,rug,shade}=r;
       if(!i){
          rug(.11,-.643,4.121,2.151,0x8aaa99);
          cabinet(-4.766,1.708,3.549,.659,.921,green,4,-1);
          for(let j=0;j<6;j++){
             const x=-6.137+j*.548;
             spin(q,x,.921,1.769,[[.096,0],[.178,.051],[.182,.283],[.139,.309],[.119,.305]],j%2?ochre:fog,stone,14);
             for(let k=0;k<3;k++)stem(q,x,1.213,1.739,.423+.108*cos(j+k),k*2.099+j,j%3?coral:pearl)
          }
          q.panel(-4.807,2.091,2.202,3.481,2.738,.109,pine,walnut);
          edition(q,-4.807,2.328,2.121,2.567,1.688,PI,4);
          obstacle(-4.807,2.205,3.483,.131,3.47,'display103');
          fold(-2.719,1.443,-2.608,2.787,2.589,fog,-.171);
          // A shallow festoon frames, rather than covers, the florist.
          for(let k of twins){
             let u=.11+1.674*k;
             q.panel(u,1.413,1.541,.073,2.809,.071,brass,bronze);
             for(let j=0;j<6;j++){
                const d=.27+.549*hash(k,j);
                q.pipe([[u-k*.228*j,2.947,1.311],[u-k*.228*j,2.771,1.244],[u-k*.228*j-.047,2.797-d,1.239]],.008,green,plain,4,5);
                for(let p=0;p<4;p++){
                   const v=u-k*.228*j-.012*p,h=2.802-d*p/4,s=p%2?1:-1;
                   q.face([v,h,1.232],[v+s*.105,h-.009,1.187],[v+s*.111,h-.129,1.169],[v+s*.019,h-.091,1.153],p%3?0x55804e:mint,plain)
                }
             }
          }
          cabinet(5.619,2.943,2.889,.784,.757,wood,3,-1);
          for(let j=0;j<4;j++)jar(q,4.666+j*.623,.764,2.914,.137,.432+.352*hash(1,j),j%2?mint:fog)
       }else if(i===1){
          // A genuine florist's wrapping bench with a suspended ribbon
          // spindle, shears, kraft sheets, thread guides and matching ends.
          rug(-2.726,.196,4.265,2.479,0xc3b59b);
          const x=-2.682,z=-1.223;
          for(let k of twins){
             q.panel(x+1.684*k,y+1.964,z-.417,.041,1.979,.052,brass,bronze);
             q.pole([x+1.684*k,y+2.904,z-.418],[x+1.684*k,y+3.618,z+.12],.023,brass,bronze,7)
          }
          q.pole([x-1.694,y+2.376,z-.414],[x+1.694,y+2.376,z-.414],.022,brass,bronze,8);
          for(let k of twins)for(let j=0;j<5;j++){
             const u=x+k*(.86+j*.156),c=[rose,teal,ochre,leather,paper][(j+(k+1))%5];
             q.pole([u-.068,y+2.376,z-.414],[u+.068,y+2.376,z-.414],.144,c,linen,18);
             const p=(t,s)=>[u+.038*s+.021*sin(6*t),y+2.36-(.45+j*.061)*t,z-.274+.046*sin(5*t)];
             for(let a=0;a<8;a++)q.face(p(a/8,-1),p((a+1)/8,-1),p((a+1)/8,1),p(a/8,1),c,linen)
          }
          cabinet(6.021,2.524,2.034,.764,.833,wood,2,-1);
          for(let j=0;j<3;j++){
             const u=5.442+.579*j;rolled(q,u,y+.948,2.527,.111,.576,[paper,sand,rose][j],false)
          }
          ring(q,.906,y+2.893,1.096,1.638,.643,.058,green);
          for(let s of twins)q.pole([.906+1.62*s,y+2.987,1.096],[.906+1.62*s,y+3.864,1.096],.013,brass,bronze,6)
       }else{
          // Preserve the long view through both barrel vaults. The seed
          // cabinet lies at the west end behind the tea station.
          cabinet(-6.183,-1.794,1.408,.656,.794,green,2);
          for(let j=0;j<4;j++)jar(q,-6.659+j*.304,y+.794,-1.841,.124,.261+.133*sin(j),j%2?mint:pearl);
          for(let k of twins){
             const X=k*3.612;
             for(let j=0;j<3;j++){
                const Z=-3.24+j*3.239,h=2.533+.205*cos(j*1.131+k);
                q.pole([X,y+4.358,Z],[X,y+h+.241,Z],.009,brass,bronze,5);
                spin(q,X,y+h,Z,[[.082,0],[.188,.039],[.237,.294],[.204,.322]],wood,walnut,15);
                q.disc(X,y+h+.32,Z,.197,.009,graphite,stone,12);
                for(let p=0;p<5;p++){
                   const a=TAU*p/5,u=X+.154*cos(a),v=Z+.154*sin(a);
                   stem(q,u,y+h+.211,v,.29+.123*cos(p+j),a,p%2?paper:rose)
                }
             }
          }
          for(let k of [-1,1])shade(2.174+k*.994,y+.021,2.372,1.21,.921);
          // Climbing stems follow the two outside ribs. The middle of
          // each bay stays transparent right down to the horizon.
          for(let s of twins)for(let k of twins){
             const x=s*7.221,z=k*4.312;
             const pt=t=>[x+.169*cos(t*TAU*2),y+.036+t*2.409,z+.133*sin(t*TAU*2)];
             for(let l=0;l<18;l++){
                const a=l/18,p=pt(a),r=pt(a+1/18);
                q.pole(p,r,.015,green,plain,5);
                const d=(l%2?1:-1),X=p[0],Y=p[1],Z=p[2],tip=[X+d*.241,Y+.258,Z-.074*k];
                q.face(p,[X+d*.23,Y+.083,Z-.045*k],tip,[X+d*.134,Y+.136,Z-.142*k],0x679160,plain);
                q.face(p,[X+d*.134,Y+.136,Z-.142*k],tip,[X+d*.041,Y+.214,Z-.071*k],0x387953,plain)
             }
          }
       }
       shade.end()
    }
    for(let i=0;i<3;i++)conservatory(room(bloom,i),i);
    palm45?.decks({room,film,post,club,diner,bloom});

 }
 function staff(t){
   const k=hosts.find(o=>abs(F-P.y)<2.47&&hypot(P.x-o.b.x-o.x,P.z-o.b.z-o.z)<18.6);
   if(!k){if(attendant)attendant.root.visible=false;return}
   if(!attendant){attendant=makeActor('host');shell.add(attendant.root)}
   const x=k.x+k.b.x,z=k.z+k.b.z;
   attendant.root.visible=true;attendant.root.position.set(x,F,z);attendant.root.rotation.y=k.yaw+clamp(shortAngle(Math.atan2(P.x-x,P.z-z)-k.yaw),-.36,.36);
   attendant.pose(t,0,false,'',0,!!state.modal)
 }
 function stats(){
   let calls=0,tris=0,bytes=0;const seen=new Set();
   shell.traverseVisible(o=>{let g=o.geometry;if(!g)return;calls++;tris+=(g.index||g.attributes.position).count/3*(o.count??1)});
   shell.traverse(o=>{let g=o.geometry;if(!g||seen.has(g))return;seen.add(g);for(let k in g.attributes)bytes+=g.attributes[k].array.byteLength;bytes+=g.index?.array.byteLength||0});
   return [calls,Math.round(tris),+(bytes/1048576).toFixed(2),actions.length]
 }
 cinema();food();wellness();travelClub();glasshouse();promenade();touches();finishing();streetStudio103();fitPort103();
 for(let b of sites){
   b.outer.end();b.low.end();for(let q of b.details)q.end();
   b.far.visible=false;delete b.outer;delete b.low;delete b.details
 }
 nursery.finish();frame.copy(saved);
 detailCallbacks.push((camera,q)=>{
   const p=camera.position,f=q===0?.73:q===1?.874:1;
   for(let s of sites){
     const d=hypot(s.x-p.x,s.z-p.z,(p.y-8)*.57);
     s.near.visible=d<(q===0?101:q===1?148:206)+(s.near.visible?5:0);s.far.visible=!s.near.visible&&d<874
   }
   for(let {g,x,y,z,r} of lod){
      g.visible=abs(y-p.y+1.912)<4.13&&hypot(x-p.x,z-p.z)<r*f;
      // From within the opaque upper floors, the original 4.13 m band
      // also loaded the studio directly below the camera through its slab.
      if(palm45&&g.visible&&x===sites[0].x&&z===sites[0].z&&y>F+.3&&
         p.y>y+4.37&&p.x>x-19.4&&p.x<x-3.46&&abs(p.z-z)<3.73)g.visible=false
   }
   palm45?.sync(p,q);
 });
 game.tick(t=>{for(let fn of animate)fn(t);staff(t)});
 return {targets,actions,doors,volumes,stats,lift:id=>{const b=sites.find(o=>o.id===id);if(b)lift(b)},visit:id=>{
   const b=sites.find(o=>o.id===id),p=targets[id];return !!p&&next(b,0,p.x-b.x,p.z-b.z,p.yaw)
 }}
})();
