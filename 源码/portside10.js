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
   q.lens=()=>Trips.camera(b.x+x,F+b.levels[i]+1.31,b.z+z,yaw+q.pan,pitch+q.tilt,58);Trips.begin(q)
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
 function cinema(){
   const b=site('portFilm','棕影放映馆',-53,-338.42,['放映厅 · 鲸过月湾','影像书店 · 露台','海图画廊','暮色放映室','光学工作室','临港茶间','影像会客室','天台观景台'],4.37,1.257),m=b.outer;
   const screen=lanternFilm(),H=b.levels[1],d=9.38;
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
   function show(){
     const title='鲸过月湾 · 无声短片';
     time=0;inside=true;paused=false;
     const s={title,kind:'rest9',buttons:[['KeyE','离席',()=>Trips.leave(true),'main'],
       ['KeyQ',()=>paused?'继续':'暂停',()=>{paused=!paused}],['KeyC','重放',()=>{time=0;paused=false}],
       ['Space','留影',()=>Trips.snapshot(title)]],free:()=>{inside=false;paused=false}};
     s.tick=dt=>{
       if(!paused)time=(time+dt)%32;
       Trips.status((paused?'暂停　':'放映中　')+Math.floor(time)+' / 32 秒','Q 暂停 · C 重放 · 空格留影 · E 离席',time/32)
     };
     s.lens=()=>Trips.camera(b.x+10.342,F+1.728,b.z+.028,PI/2+clamp(s.pan,-.62,.62),.112+clamp(s.tilt,-.24,.43),innerWidth<innerHeight?84:41);
     Trips.begin(s)
   }
   animate.push(t=>{
     if(!inside&&(!b.near.visible||abs(P.x-b.x)>33||abs(P.y-F)>7.2||abs(P.z-b.z)>16))return;
     let frame=Math.floor((inside?time:t%32)*(inside?24:9));
     if(frame!==cached){cached=frame;screen.paint(inside?time:t%32)}
   });
   for(let j=0;j<3;j++){
     let x=7.378+j*2.447;
     for(let s of twins){
       for(let k=0;k<3;k++){
         let z=s*(1.089+k*.946),c=k%2?0x7d3539:0x944640;
         round(q,x,0,z,.679,.648,.31,.167,dim,linen,3);
         round(q,x,.323,z,.825,.779,.179,.15,c,linen,3);
         q.panel(x-.368,.804,z,.187,.961,.819,c,linen,.087,[0,0,.093]);
         q.panel(x-.253,1.102,z,.124,.267,.666,0xb56e54,linen,.052);
         for(let r of twins)round(q,x,.452,z+.389*r,.81,.434*.27,.164,.043,wood,walnut,3)
       }
       body(b,x,s*2.029,.997,2.819,0,1.286,'seat')
     }
     spot(b,0,x,0,'入座 · 鲸过月湾',show,1.771)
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
     for(let j=0;j<3;j++)pendant(n,u-4.661+j*3.692,y+3.97,0,.526);
     if(i===5||i===6){
       sofa(b,n,u+.586,y,-2.796,3.863,coral);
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
         if(j===1&&(i===1||i===4)){
           // The print stays on a higher backboard, behind the selling surface.
           desk(b,x,y,-2.215,3.208,i===1?teal:sea);
           n.panel(x,y+1.876,-2.783,3.01,2.059,.106,dark,walnut);
           printPanel(n,x,y+2.239,-2.719,2.626,1.117,i*5+j);
           body(b,x,-2.773,3.026,.271,y+.817,y+2.914,'display');
           if(i===1)counter(b,i,'PhotoBooks','影像书店',x,-2.215,0,1.004,['shell','postcard','jam','flowers'],.711,.961,1.591,1.84);
           else counter(b,i,'Lens','光学工作室',x,-2.215,0,1.004,['lens'],0,1.178,1.591);
           continue
         }
         round(n,x,y,-2.215,3.01,.736,.711,.287,wood,walnut,3);
         body(b,x,-2.215,3.013,.744,y,y+2.877,'display');
         printPanel(n,x,y+1.83,-2.209,2.938,2.122,i*5+j)
       }
       if(i===2||i===3)spot(b,i,u-1.281,-.386,i===2?'海图 · 收藏画面':'暮色放映 · 观看',
         ()=>i===3?show():rest(b,i,u-.561,1.46,0,.139,'海图画廊'))
     }
     plantPot(b,u+w*.5-1.478,y,-2.024,.382)
   }
 }
 // A shared risograph rack. Every print uses its own frame and lens angle.
 const prints=new Map();
 function coastPrint(i){
   i%=12;
   if(prints.has(i))return prints.get(i);
   const map=R8.canvasTexture(512,352,(p,w,h)=>{
     let c=[['#e8b88d','#973c3f','#75373b','#4c3434'],['#b5d4c8','#518b7d','#326365','#1c4148'],['#a2b5ca','#456277','#233746','#3b5568']][i%3];
     p.fillStyle='#f9edd9';p.fillRect(0,0,w,h);p.save();p.beginPath();p.rect(13,13,w-26,h-55);p.clip();
     p.fillStyle=c[0];p.fillRect(0,0,w,h);
     p.fillStyle='#fff4d9';p.beginPath();p.arc(135+216*hash(i,9),104,66,0,TAU);p.fill();
     for(let j=0;j<8;j++){
       p.fillStyle=c[1+j%3];p.beginPath();p.moveTo(0,355);
       for(let k=0;k<=64;k++)p.lineTo(8*k,149+j*25+27*sin(k*.102+i+j*1.6)+13*cos(k*.19-j*1.4));
       p.lineTo(512,355);p.fill()
     }
     p.fillStyle='#fff4c1';let u=137+224*hash(i,4);
     p.beginPath();p.moveTo(u-4,161);p.lineTo(u-31,222);p.lineTo(u-4,220);p.lineTo(u-4,161);p.fill();
     p.beginPath();p.moveTo(u,173);p.lineTo(u+31,218);p.lineTo(u,219);p.fill();
     for(let j=0;j<88;j++){p.globalAlpha=.27;p.fillRect(hash(i,j)*512,218+hash(j,17)*97,hash(j,21)*42,1.25)}
     p.restore();p.fillStyle=c[3];p.font='16px Georgia';p.fillText('P O R T    S T U D I E S',23,336);
     p.textAlign='right';p.fillText('Nº '+String(i+1).padStart(2,'0'),488,336)
   },'中央港版画 '+i);prints.set(i,map);return map
 }
 function printPanel(q,x,y,z,w,h,i,angle=0){
   q.panel(x,y,z,w+.123,h+.124,.119,brass,bronze,0,[0,angle,0]);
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
       let index=1;
       spot(b,1,-2.99,-.133,'套色工坊 · 制作海岸画',()=>{
         const session={kind:'rest9',title:'海风邮社 · 套色工坊',buttons:[
           ['KeyQ','换版',()=>{index=(index+1)%12;canvas.material.map=coastPrint(index)}],
           ['Space','存进纪念册',()=>Trips.snapshot('中央港套色画 · '+(index+1))],['KeyE','离开',()=>Trips.leave(true),'main']
         ]};
         session.tick=()=>Trips.status('海岸版画 · '+(index+1)+' / 12','Q 切换图版 · 空格收藏 · E 离开');
         session.lens=()=>Trips.camera(b.x-2.987,F+y+1.49,b.z+1.089,0,0,47);
         Trips.begin(session)
       });
       desk(b,2.027,y,1.631,3.803);
       counter(b,i,'Prints','海岸印刷工坊',2.027,1.631,0,1.004,['postcard','shell','jam','flowers'],.841,1,1.315,1.826)
     }
   }
   shaft(b,5.442,-1.846,0,2.413,1.629)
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
   animate.push(t=>{if(!busy&&b.near.visible)axis.rotation.z=1.338*sin(t*.932)});
   spot(b,i,x,z+1.563,'浪峰平衡 · 六次计时挑战',()=>{
     let n=0,hits=0,last=-1,phase=.87,msg='指针到绿区时按空格';
     let s={kind:'rest9',title:'浪峰平衡',buttons:[
       ['Space','按下',()=>{
         if(n===6||last>0&&s.t-last<.39)return;
         last=s.t;n++;
         if(abs(axis.rotation.z)<.391){hits++;msg='命中绿区'}else msg='再看准一些'
       },'main'],
       ['KeyQ','重来',()=>{n=hits=0;last=-1;phase=.87;msg='指针到绿区时按空格'}],['KeyE','离开',()=>Trips.leave(true)]
     ],free:()=>{busy=false}};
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
         q.pole([x-.461,y+.19,1.061],[x+.461,y+.19,1.061],.152,0xd2c6ac,linen,14);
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
     q.face(p(0,0),p(.44,1),p(1,0),p(.531,-1),0x387a50,plain)
   }
   for(let j=0;j<6;j++){
     let b=a+j*1.047;
     const p=(d,w)=>[u+d*.154*cos(b)-.067*w*sin(b),k+.171*d-.109*d*d+.023*w*w,v+d*.154*sin(b)+.067*w*cos(b)];
     for(let s of twins)q.face(p(0,0),p(.524,s),p(1,0),p(.61,0),c,plain)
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
       q.panel(.573,.179+j*.042,.071-j*.007,.214-.096*(j%2),.014,.01,j===3?led:pearl,lit);
       q.panel(-.062,.011+j*.009,.083,.34,.008,.214,j%2?sand:green,linen,0,[0,j*.081,0])
     }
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
     for(let s of twins){
       let x=z+1.84*s;
       food.outer.panel(1.626,1.994,x,.102,1.278,1.029,iron,bronze);
       for(let j=0;j<6;j++)food.outer.panel(1.553,1.587+.157*j,x,.016,.025,j%2?.704:.536,j===5?led:brass,j===5?lit:bronze)
     }
     // The canopy lanterns have metal hangers, not free-floating bulbs.
     for(let s of twins)food.outer.disc(-1.598,3.199,z+s*2.131,.011,1.035,brass,bronze,5)
   }
   // Theatre seat numbers and foot lights are only resolved from the auditorium.
   let seats=detail(film,0,31);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let s of twins){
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
 cinema();food();wellness();travelClub();glasshouse();promenade();touches();finishing();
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
   for(let {g,x,y,z,r} of lod)g.visible=abs(y-p.y+1.912)<4.13&&hypot(x-p.x,z-p.z)<r*f
 });
 game.tick(t=>{for(let fn of animate)fn(t);staff(t)});
 return {targets,actions,doors,volumes,stats,lift:id=>{const b=sites.find(o=>o.id===id);if(b)lift(b)},visit:id=>{
   const b=sites.find(o=>o.id===id),p=targets[id];return !!p&&next(b,0,p.x-b.x,p.z-b.z,p.yaw)
 }}
})();
