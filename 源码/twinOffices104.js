// 云庭连廊 • one survey supplies the route list, lift stops, furniture poses,
// physical cells and scene streaming. Coordinates inside a room are relative
// to the original tower datum. API positions are world metres.
const TwinOffices104=(()=>{
 const towers=[],floors=[],bridges=[],index=new Map(),allActions=[],loaded=new Map(),active=new Set();
 const {profile,actions,divisions}=TwinDesk104;
 const sides=[-1,1],names=['会商厅','档案阅览室','工作室','庭院茶间','报告厅','样本展厅','观察室','共享书房'];
 function at(r,x,z,dy=0){return {x:r.x+x,y:r.y+dy,z:r.z+z}}
 function target(r,kind,x,z,title,handler,range=1.32,view={}){
   const p=Object.assign(at(r,x,z),{kind,title,...view});
   const act=R8.action(p.x,r.y,p.z,range,title,handler,()=>abs(P.y-r.y)<1.034,.437);
   if(kind==='pause'||kind==='table')act.reach10=()=>abs(P.y-r.y)<.254&&Interaction10.clear(P.x,P.y+1.544,P.z,p.x,p.y+1.316,p.z);
   r.points.push(p);allActions.push(act);return p
 }
 function occupy(r,kind,x,z,w,d,h,a=0){
    r.host.box(r.t.x+x,r.t.z+z,w,d,r.h,r.h+h,kind,a)
 }
 // Clip the occupied rectangle to BOTH rings of each sloping bay, using
 // the same mean tangent and inner edge as Twin10.shield.
 function envelope(t,a,b){
   const planes=[];
   for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length,dx=a[j][0]+b[j][0]-a[i][0]-b[i][0],dz=a[j][2]+b[j][2]-a[i][2]-b[i][2],len=hypot(dx,dz);
      const nx=dz/len,nz=-dx/len;
      planes.push([nx,nz,min(...[a[i],a[j],b[i],b[j]].map(p=>nx*(p[0]-t.x)+nz*(p[2]-t.z)))-.254])
   }
   return (side,lo,hi,depth=false)=>{
      let edge=40;
      for(const p of planes){
         const a=p[depth?1:0],b=p[depth?0:1];
         if(side*a>.0001)edge=min(edge,(p[2]-max(b*lo,b*hi))/(side*a))
      }
      return edge
   }
 }
 function roofRoom(r,part,wall){
   const {t,seed,host}=r,s=t.sign||1,small=t.i===2;
   const variants=[[0,1,0,3],[1,6,2,2],[3,7,4,4],[4,5,1,1],[6,4],[1,5,3],[7,3],[7,6,5]];
   const style=variants[host.variant][t.i];
   r.diningPlan=['曲木宴席','长窗书茶','冷萃甜点','料理讲台','港景共席','烘焙咖啡','远洋船宴','林冠餐室'][style];
   const u=small?2.764:3.929*s,z=small?1.044:1.675;
   const chair=(x,z,a,high=false)=>{
      part(high?'high':'stool',x,z,high?.493:.574,high?.492:.578,1.04,a);
      return {x,z,a,height:high?1.487:1.266}
   };
   let sit;
   if(small){
      part('marble',u,z,1.275,1.266,.791);
      sit=chair(u-1.129,z,PI/2);chair(u+1.129,z,-PI/2);
      part(style%2?'bar':'cold',-2.984,.079,2.532,.915,1.701,0,{style});
      part('service',-3.171,4.113,2.961,.908,1.568,PI,{style});
      for(let i of sides)chair(-3.171+i*.815,3.117,0,true);
      wall(-1.588,2.607,-1.484,4.097,1,2.504);
      part('planter',2.977,4.566,1.746,.701,1.415,.089)
   }else{
      const X=-u,Z=1.236;
      // North-side preparation, customer bar and delivery lanes.
      part(style===5||style===3?'cold':'bar',X,Z,style===5||style===3?2.517:3.426,.924,1.661,0,{style});
      part('service',u,1.284,3.522,.949,1.721,0,{style});
      sit=chair(u-.936,2.194,PI,true);chair(u+.936,2.194,PI,true);
      part('pantry',-s*6.788,.92,3.299,.716,2.514,s*PI/2,{style});
      part('pantry',s*6.711,1.368,3.262,.716,2.449,-s*PI/2,{style:style+1});
      // Preserve the approach to the original city telescope.
      const U=3.554*s,rows=[];
      const seat=(...args)=>rows.push(chair(...args));
      const arc=(x,z)=>{
         for(let i=-3;i<=3;i++){
            const a=i*.38;
            part('arcSegment',x+1.411*sin(a),z+1.411*cos(a),.383,.719,1.194,a,{origin:i===0,zz:z})
         }
         for(let i of [-1,1])rows.push({x:x+1.277*sin(i*.537),z:z+1.277*cos(i*.537),a:PI+i*.537,height:1.285})
      };
      const window=(a,h,kind='service')=>{
         part(kind,a,h,3.864,.94,1.772,PI,{style});
         for(let j of [-1,0,1])seat(a+j*1.162,h-.977,0,true)
      };
      const smallTable=(a,b)=>{
         part('marble',a,b,1.235,1.234,.791);
         for(let j of [-1,1])seat(a,b+1.091*j,j>0?PI:0)
      };
      if(style===0){
         part('marble',U,7.094,1.343,1.34,.791);arc(U,7.094);
         part('cold',6.44*s,5.984,2.51,.872,1.582,-s*1.413,{style})
      }else if(style===1||style===3||style===5){
         window(U,7.979,style===1?'panorama':'bar');
         part(style===1?'shelf':'cold',6.279*s,5.533,2.445,.842,style===1?2.226:1.61,-1.362*s,{style})
      }else if(style===2){
         part('cold',U,7.502,2.472,.843,1.621,PI,{style});
         smallTable(6.211*s,5.781)
      }else if(style===4){
         part('feast',U,7.283,3.292,1.062,.843,PI,{style});
         for(let i of [-1,0,1]){
            seat(U+i*1.066,8.242,PI);
            if(i)seat(U+i*1.066,6.287,0)
         }
         part('service',6.431*s,5.396,2.761,.798,1.371,-s*1.367,{style})
      }else{
         part(style===6?'museum':'herb',4.794*s,7.217,2.537,.864,2.027,-s*2.741,{style});
         smallTable(2.013*s,7.098);
         part('planter',6.417*s,5.784,2.211,.723,1.584,-s*1.361)
      }
      if(style===7||style===2){
         // East-facing art district and the east campus have a chef's counter.
         part('bar',-U,7.978,3.717,.941,1.793,PI,{style:5});
         for(let j=-1;j<=1;j++)chair(-U+j*1.059,6.874,0,true);
         part(style===7?'cold':'herb',-s*6.349,5.577,2.477,.864,1.838,s*1.407,{style})
      }else if(style===3||style===4||style===1){
         part('marble',-U,6.731,1.314,1.298,.791);
         const spare=rows.length;arc(-U,6.731);rows.length=spare;
         part('planter',-s*6.264,5.428,2.433,.798,1.714,s*1.416)
      }else{
         part('feast',-U,6.928,3.014,1.059,.813,0,{style});
         for(let i of [-1,1])for(let j of [-1,1])chair(-U+i*.848,6.928+j*.993,j<0?0:PI);
         part(style===6?'pantry':'planter',-s*6.284,5.638,2.437,.716,1.873,s*1.44,{style})
      }
      for(let j of sides)wall(2.128*j,3.722,4.717*j,3.891+.183*j,(style+(j>0?2:0))%4,2.116+.142*(style%4));
      r.dinner=target(r,'table',U,5.949,'景观席 · 双人用餐',()=>TwinRooms104.meal(r,U,7.118,rows),1.128);
      r.terrace=target(r,'terrace',.611,t.rz+.681,'露天眺台 · 望远镜',()=>TwinRooms104.terrace(r),.987)
   }
   r.lounge=target(r,'pause',small?1.747:u,z+1.146,'云顶双席 · 靠窗入座',()=>pause(r,sit),1.193)
 }
 function plan(r,a,b){
   const {t,shape,seed,hand,y,sector,open,top,n}=r,far=envelope(t,a,b||a);
   const narrow=t.i===2,wing=t.i>3;
   const parts=r.parts=[],ceiling=r.height;
   const wall=(x,z,u,v,mode,H=2.44)=>{
      const w=hypot(x-u,z-v),d=mode===3?.367:.159;
      parts.push({kind:'screen',x:(x+u)/2,z:(z+v)/2,w,d,h:min(H,ceiling-.198),a:Math.atan2(z-v,u-x),mode});
      occupy(r,'partition',(x+u)/2,(z+v)/2,w,d,min(H,ceiling-.198),Math.atan2(z-v,u-x))
   };
   const part=(kind,x,z,w,d,h,a=0,info={})=>{
      parts.push({kind,x,z,w,d,h,a,...info});
      occupy(r,kind==='stool'?'seat':kind==='shelf'?'showcase':kind==='desk'?'counter':'table',x,z,w,d,h,a)
   };
   const front=t.lz-t.z;
   // The glazed return is sized from both storey profiles. Keep the
   // lift-to-table path and every pre-existing window seat free.
   function apron(side,form,xb,zb,line,D,W,master){
      if(master&&D>6.819&&W>5.24&&!narrow||form===4)return;
      const z=min(D-.042,8.232),cut=min(far(side,z-.38,z+.38)-.113,6.124);
      const span=min(cut-2.179,max(1.598,(cut-1.981)*(.657+.107*((seed+form+side+2)%3))));
      if(span<1.642||z-zb<(form===6?2.831:form===8?2.425:2.31))return;
      const u=clamp(xb+(side===hand?.44:-.304),2.179+span/2,cut-span/2);
      const x=side*u;
      if(parts.some(o=>{const c=abs(cos(o.a)),s=abs(sin(o.a));
         return abs(x-o.x)<(span+o.w*c+o.d*s)*.5+.086&&abs(z-o.z)<(.652+o.d*c+o.w*s)*.5+(['stool','high','bench'].includes(o.kind)?.869:.172)
      }))return;
      const use=['brief','stack','plan','tea','brief','sample','survey','stack','tray','brief'][form];
      const high=form===3||form===6||form===8?1.427:form===2?1.794:2.063;
      part('studio',x,z,span,.661,high,PI,{use,form})
   }
   if(!open){
      if(r.n||!wing){
         const D=max(.77,min(3.594,far(-1,-1.795,1.795,true)+front-.12));
         part('shaft',0,front-D/2,3.59,D,ceiling)
      }
      target(r,'lift',0,front+1.51,t.key+' 座电梯 · '+r.floor+'F',()=>select(t.office,r.n),1.862)
   }else r.points.push({...r.stop,title:t.key+' 座电梯 · '+r.floor+'F',kind:'lift'});
   const rest=top||!open&&r.n===t.n-2&&!wing&&t.n>14;
   for(const s of sides){
      const counter=s===hand,food=!counter&&rest;
      const z=open?(narrow?-3.526:-5.064):narrow?-1.803:-(2.216+.226*((seed+(s===1?1:0))%4));
      const edge=far(s,z-.581,z+.742);
      const inside=narrow?1.908:open?2.299:2.029;
      const w=clamp(edge-inside-.194,1.39,2.328);
      const x=s*min(inside+.526*(edge-inside),edge-w*.5-.087);
      const kind=food?'dining':counter?'desk':sector==='library'||sector==='archive'?'folio':'lab';
      const depth=kind==='desk'?1.122:1.004;
      part(kind,x,z,w,depth,food?.958:kind==='desk'?1.558:1.488,0,{side:s});
      const point={tx:x,ty:kind==='desk'?1.315:kind==='folio'?1.136:1.232,tz:z-.089,distance:w*.588+.324};
      if(counter){
         r.office=target(r,'office',x,z+1.327,r.unit+' · '+r.task+' · '+actions[sector],()=>TwinDesk104.start(r,r.office),1.324,point)
      }else if(food){
         const menus=[['meal','juice','cake'],['bread','tea','jam'],['bun','coffee','cake'],['meal','tea','bread'],
            ['meal','coffee','juice'],['loaf','jam','milk'],['cake','tea','berry'],['bun','tea','juice']];
         const goods=menus[(r.host.variant+2*t.i+(top?0:1))%menus.length].map((key,i)=>({key,x:(i-1)*w*.286,y:.951,z:.049,scale:1,tagZ:.311}));
         r.restaurant={id:'tw104_'+r.id,name:r.city+' · '+t.key+'座云景餐厅',x:r.x+x,y,z:r.z+z,a:0,goods};
         r.food=target(r,'restaurant',x,z+1.451,'云景餐厅 · 挑选商品',()=>{stock(r);return partial9.shopfront?.browse(r.restaurant.id)},1.54,point)
      }else{
         r.study=target(r,'study',x,z+1.302,kind==='folio'?(sector==='archive'?'档案调阅 · 摘录与翻页':'窗前阅览 · 借书与翻页'):TwinRooms104.device(sector)+' · 操作',()=>kind==='folio'?TwinDesk104.read(r,r.study):TwinRooms104.operate(r,r.study),1.313,point)
      }
      if(counter){
         const behind=z-.998;
         const enough=far(-1,x-.364,x+.364,true)+z>1.789;
         if(!open&&(!wing||n)&&enough)r.clerk=at(r,x,behind);
         else{
            r.clerk=at(r,x,z-.881);
            occupy(r,'staff',x,z-.881,.557,.536,1.856);
            r.standing=true
         }
      }
      if(open){
         // The transverse link runs through the centre. The two short
         // returns stop north of its centreline and the original shops.
         const u=s*(narrow?2.322:2.688);
         wall(u,z+.43,u+.094*s,z+1.641,(seed+(counter?1:2))%3,2.658);
         if(!narrow)wall(s*(abs(x)+w*.53+.141),z-1.194,s*(abs(x)+w*.53+.141),z+.414,2,2.883);
         continue
      }
      if(wing&&!r.n)continue;
      const X=abs(x),rear=far(-1,x-.732,x+.732,true);
      if(rear+z>1.78){
          part('stool',x,z-.985,.694,.705,counter?1.58:1.061,0,{office:true});
          const space=rear+z;
          if(space>2.597){
            const shelfD=min(rear-.37,8.047),span=min(2.735,max(1.249,far(s,-shelfD-.24,-shelfD+.24)-2.51));
            const rx=s*min(X,far(s,-shelfD-.24,-shelfD+.24)-span*.5-.069);
            part('shelf',rx,-shelfD,span,.517,2.136,0,{style:(shape+(s===1?2:0))%5});
            if(space>4.379){
               const U=s*(2.258+(seed%3)*.102);
               wall(U,z-1.06,U-.146*s,z-2.742,(shape+2)%4,2.544)
            }
          }
      }
      const edge2=far(s,z-.73,z+1.09);
      if(edge2-X>w/2+1.011)part('shelf',s*(edge2-.353),z+.129,1.524,.51,2.184,-s*PI/2,{style:(seed+(s>0?2:0))%5});
      const line=.612+((seed+(s>0?3:0))%4)*.126,lip=1.548;
      const end=min(far(s,line-.532,line+.436)-.296,8.131);
      const wrap=(shape+s+5)%4;
      wall(lip*s,line,(end-.126)*s,line+.223*(wrap-1),wrap,2.391+.17*(seed%4));
      // A public work surface along the service face of a partition,
      // leaving the existing side passage and staff door behind it.
      const back=parts.find(o=>o.kind==='screen'&&o.x*s>1.43&&o.z>.25&&o.w>1.86);
      if(back&&(!rest||counter)&&(counter||((seed+s+3)%4===0))){
         const a=back.a+(s>0?PI:0),len=min(back.w-.363,1.778+.379*((seed+t.i+(s>0?2:1))%4));
         const U=min((back.w-len)*.313,.927)*(seed%3-1);
         const D=back.d*.5+.366;
         const X=back.x+D*sin(a)+U*cos(a),Z=back.z+D*cos(a)-U*sin(a);
         const use=counter?r.sector:kind==='folio'?'library':'tools';
         const zmin=Z-.277-abs(sin(a))*len*.5;
         // The side approach to desks in C is also a turning pocket.
         // Keep it usable from the original oblique counter station.
         const dx=x-s*1.434-X,dz=z+2.113-Z;
         const clear=hypot(max(0,abs(dx*cos(a)-dz*sin(a))-len*.5),max(0,abs(dx*sin(a)+dz*cos(a))-.269));
         if(len>=1.388&&zmin-z>1.802&&abs(X)>len*.5+1.667&&(!narrow||!counter||clear>.368))
            part('intake',X,Z,len,.538,1.154,a,{use,side1042:s})
      }
      let D=min(8.004,far(1,s*1.558,s*3.428,true)-.321);
      D=max(3.318,D);
      const W=far(s,line+.271,D-.163);
      const length=min(2.038,D-line-2.074);
      if(length>.379)wall(lip*s,line+.247,(lip+.077)*s,line+length+.237,(wrap+1)%3,2.261+.098*shape);
      const xb=max(2.376,min(W-1.124,(W+lip)*.488)),zb=(D+line)*.5+.213;
      const section=(shape+(s===1?3:0))%8;
      const master=sector==='library'||sector==='archive';
      const deep=D-line>4.137&&W>4.367;
      const seminar=deep&&D-line>4.872&&W>5.24;
      const requested=master&&counter?1:section;
      const form=rest?8:!deep?9:requested===0&&!seminar?3:requested===4&&!seminar?2:requested;
      (r.wings??={})[s]=form===9?'窗边短歇':form===8?'景观餐室':names[form];
      let outer=false;
      const chair=(u,v,a)=>part('stool',s*u,v,.579,.578,1.019,a);
      if(form===8){
         const service=counter?seed%2?'bar':'cold':deep?'feast':'marble';
         if(deep){
            if(counter&&narrow){
               part('panorama',s*(xb+.421),zb,2.453,.871,1.729,-s*PI/2,{style:shape});
               for(let j of sides)part('high',s*(xb-.496),zb+j*.498,.488,.486,1.041,s*PI/2)
            }else if(counter){
               const h=zb+.637;
               part(service,s*xb,h,min(2.527,W-1.831),.876,1.682,PI,{style:shape});
               for(let i of sides)part('high',s*xb+i*.681,h-.942,.491,.488,1.041)
            }else{
               part('feast',s*xb,zb,2.38,1.058,.841,-s*PI/2,{style:shape});
               for(let j of sides)chair(xb+(narrow?.996:-.996),zb+.627*j,narrow?-s*PI/2:s*PI/2)
            }
         }else part('bench',s*xb,zb,min(2.121,W-2.036),.871,.981,0,{style:6})
      }else if(form===0){
         part('conference',s*xb,zb,2.329,.994,1.365,0,{style:0});
         chair(xb,zb-1.192,0);
         for(let j of sides)chair(xb+j*.63,zb+1.192,PI);
         part('presentation',s*xb,line+.683,2.206,.117,2.17,0,{style:form})
      }else if(form===4){
         part('presentation',s*xb,zb+1.961,2.116,.126,2.283,PI,{style:form});
         part('lectern',s*(xb+.588),zb+1.167,.698,.638,1.269,PI+s*.243);
         chair(xb,zb-1.192,0);
         for(let i of sides)chair(xb+i*.517,zb+.012,-s*.073)
      }else if([1,2,5,7].includes(form)){
         const len=min(2.537,D-line-1.43),books=form===1||form===7;
         if(form===7&&W>6.39){
            part('reading',s*xb,zb,min(2.361,2*(W-xb-.736)),.874,1.341,0,{style:7});
            for(let j of sides)chair(xb,zb+1.192*j,j===1?PI:0)
         }else{
            const u=xb+.08;
            part(books?'reading':'display',s*u,zb,len,.724,1.311,-s*PI/2,{style:form});
            for(let j of sides)chair(u-.793,zb+j*.545,s*PI/2)
         }
         if(books){
            part('shelf',s*(W-.326),zb,min(3.416,D-line-1.049),.504,2.338,-s*PI/2,{style:0,reading:true});
            outer=true
         }
      }else if(form===3){
         part('circle',s*xb,zb,1.292,1.291,.857,0,{style:form});
         for(let k of sides)chair(xb,zb+1.191*k,k<0?0:PI);
         if(W>6.36)chair(xb+1.212,zb,-s*PI/2)
      }else{
         part('bench',s*xb,zb+.086,min(2.547,W-2.036),.879,.983,0,{style:form});
         if(deep)part('viewer',s*xb,zb+1.397,.514,.631,1.615);
         else{
            const seat=parts.at(-1);
            seat.log1042=sector;
            // On the tapered seaward elevations the complete bay is
            // narrow at its tip. Sample the width beside the actual seat.
            if(r.host.town.key==='sail'){
               const edge=far(s,zb-1.552,zb+.394),end=xb+seat.w/2;
               if(edge-end>1.174){
                  part('shore',s*(edge-.226),zb-.578,1.923,.378,1.539,-s*PI/2,
                     {use:sector==='marine'?'tide':'sample'})
               }
            }
         }
      }
      if(!outer&&W>5.988){
         const X=s*(W-.478);
         part(master?'shelf':form===8?'pantry':'planter',X,zb,master?2.438:1.748,.736,master?2.322:1.593,-s*PI/2,{style:form%5,reading:master})
      }
      if(!narrow&&D>6.2&&W>5.24){
         // A full-height return, and an inner bookcase or acoustic pane,
         // leave an open passage beside the desk, clear of both chair legs.
         const reach=min(6.433,D+.054),u=1.62;
         if(reach>zb+2.076&&xb>3.511)wall(s*u,zb+1.257,s*(u+.057),reach,1,2.263);
         if(master&&D>6.819){
            const farZ=min(7.556,D-.17),width=min(2.95,far(s,farZ-.358,farZ+.358)-2.401);
            if(width>1.511&&farZ-zb>2.021)
               part('shelf',s*(1.826+width*.5),farZ,width,.578,2.724+.05*((seed+s+3)%3),s*.117+PI,{style:0,reading:true,return:true})
         }
      }
      apron(s,form,xb,zb,line,D,W,master);
      if(s===-hand){
         const seat=parts.find(o=>o.z>line&&o.x*s>1.51&&(o.kind==='stool'||o.kind==='bench'||o.kind==='high'));
         r.lounge=target(r,'pause',s*1.125,zb+.387,'临窗 · '+r.wings[s],()=>pause(r,seat),1.165)
      }
   }
   // The south return is usable from inside the aisle. Low landmark
   // islands and reading carts turn an exposed wall into a destination.
   if(!open&&(!wing||n)){
      const reach=far(1,-1.614,1.614,true)-.744;
      const mode=sector==='library'||sector==='archive'?'stack':
        sector==='forest'||sector==='monitor'?'grove':sector==='plan'||sector==='home'||sector==='material'?'block':
        sector==='water'||sector==='energy'?'hydro':sector==='marine'?'sail':sector==='civic'?'assembly':'leaf';
      const z=min(8.863,reach);
      if(z>4.757){
         part('landmark',0,z,2.793,.931,mode==='stack'?ceiling-.09:1.912,0,{style:mode});
         r.landmark=target(r,'exhibit',0,z-1.029,'临窗展台 · '+TwinRooms104.exhibits[mode],()=>TwinRooms104.visit(r,mode,z),1.008)
      }
      for(let s of sides){
         const D=far(-1,2.982*s,4.74*s,true),W=far(s,-5.06,-2.643);
         if(!narrow&&W>6.87&&D>7.186&&far(s,-6.131,-4.171)>W-.709){
            const X=s*(W-1.078);
            if(D>7.723&&far(s,-7.513,-6.271)>5.902){
               const X=s*3.877;
               const length=min(5.674,W-1.966);
               wall(s*2.622,-4.786,s*length,-4.786,(shape+2)%3,2.651);
               part('staff',X,-6.561,1.947,.732,1.363,PI);
               part('stool',X,-5.678,.686,.706,1.061,PI,{office:true});
               if(s===hand)part('divider',s*length,-5.441,.106,1.124,2.651)
            }else{
               part(sector==='library'||sector==='archive'?'cart':'staff',X,-4.736,1.641,.793,1.32);
               part('stool',X,-5.646,.694,.712,1.061,0,{office:true})
            }
         }
      }
   }
   // Public arrival, behind the transverse bridge and outside the existing
   // shop counter. Each island faces the open aisle. There is no worktop
   // between the bridge mouth and either lift.
   if(open&&!top||wing&&!n){
      const s=wing?-t.sign:t.sign||1,market=open&&t.open[1]===n;
      const sectorDisplay={library:'stack',archive:'stack',home:'plan',plan:'plan',material:'sample',
         water:'survey',energy:'survey',marine:'tide',monitor:'sample',forest:'forest',media:'studio'};
      const use=wing?t.i===4?'bread':'gift':sectorDisplay[sector]||'brief';
      const x=s*(wing?3.741:narrow?market?4.442:3.502:market?5.563:4.223);
      const z=wing?6.577:narrow?market?4.305:3.673:market?5.89:4.841;
      const w=wing?2.185:narrow?market?1.645:2.126:market?2.054:2.86;
      const a=-s*PI/2;
      part('forum',x,z,w,.884,2.39,a,{use});
      r.entry1042=parts.at(-1);
      if(!wing&&!narrow&&!market){
         // Outside the two-way A–B route on the unbridged shoulder.
         // The D approach remains clear on its south centreline.
         const room={stack:'阅览长案',plan:'城市模型',survey:'流域示教台',tide:'灯塔与帆',forest:'种实标本',studio:'录音工作台',sample:'观察标本',brief:'公众议事席'};
         const width=min(3.571,3.17+.132*((seed+t.i)%4)),u=6.371*s;
         part('salon',u,-.147,width,.867,2.737,a,{use});
         for(let j of sides)part('stool',s*5.201,-.147+.771*j,.579,.578,1.019,s*PI/2,{title:room[use]+' · 入座'});

         wall(s*5.312,3.273,s*5.778,5.696,sector==='library'?3:(t.i+r.host.variant)%3,2.71);
         part('stool',s*2.87,6.779,.579,.578,1.019,PI-.329*s,{title:'等候席 · 看展'});
         part('stool',s*3.906,6.785,.579,.578,1.019,PI+.317*s,{title:'等候席 · 看展'})
      }
   }
   if(open){
      if(top){
         roofRoom(r,part,wall)
      }else if(!narrow){
         if(t.i!==3)part('landmark',0,8.652,2.793,.931,1.912,0,{style:sector==='library'?'stack':sector==='civic'?'assembly':sector==='forest'?'grove':sector==='marine'?'sail':'leaf'});
         for(const s of sides){
            const U=s*4.236;
            part('planter',U,7.824,2.29,.732,1.427);
            if(n!==0||t.i!==3)wall(U+s*1.948,5.969,U+s*2.182,7.343,2,2.338)
         }
         // Small high-backed conversation bay; avoid the market service lane.
         const u=-hand*5.285;
         wall(u,-3.142,u+1.423*Math.sign(u),-2.881,(seed+1)%3,2.19)
      }
   }
 }
 // Retain the corridor command. At the chair itself, only accept a
 // position beside the front or an open side, with an unbroken ray
 // over the actual cushion. The frame follows the model's local +Z.
 function forum(r){
    const o=r.entry1042;if(!o)return;
    const v=at(r,o.x+sin(o.a)*1.47,o.z),title=TwinRooms104.guide1042[o.use]+' · 查阅三页';
    const steps=()=>r.t.office.levels;
    const describe=()=>{
       let page=0;
       const floors=steps(),where=()=>[r,floors.find(p=>p.n&&!p.open&&!p.top)||r,floors.at(-1)][page];
       return Trips.begin({kind:'twinGuide1042',title:r.name+' · '+TwinRooms104.guide1042[o.use],
          buttons:[['KeyA','上页',()=>page=(page+2)%3],['KeyD','下页',()=>page=(page+1)%3],['KeyF','拍照',()=>Trips.snapshot(r.name)],['KeyE','合上',()=>Trips.leave()]],
          tick(){
             const b=where(),line=page===2?'观景餐厅　'+b.restaurant.goods.map(g=>civicSpec.items[g.key].name).join('、'):
               page===1?b.task+'　'+(b.study?.title||b.office.title):r.unit+'　'+TwinDesk104.actions[r.sector];
             Trips.status(r.t.key+' 座　'+b.floor+'F　'+b.label,line+'　'+(page+1)+' / 3')
          },
          lens(){
             const u=(page-1)*o.w*.188;
             Trips.gaze(new T.Vector3(v.x,v.y+1.575,v.z-u*sin(o.a)),new T.Vector3(r.x+o.x,r.y+1.356,r.z+o.z-u*sin(o.a)),51)
          }
       })
    };
    const act=R8.action(v.x,v.y,v.z,.921,title,describe,()=>abs(P.y-v.y)<.248,.443);
    act.reach10=()=>abs(P.y-v.y)<.248&&Interaction10.clear(P.x,P.y+1.56,P.z,v.x,v.y+1.453,v.z);
    allActions.push(act);r.guide1042={...v,title,act}
 }
 function seatEdges(r){
    r.seats=[];
    const available=(x,z)=>!solidAtFoot(x,z,r.y,.346,1.822,false)&&abs(surfaceAt(x,z,r.y)-r.y)<.074;
    const chairs=r.parts.slice();
    if(r.terrace)chairs.push({kind:'bench',title:'露天长椅 · 观景',x:-1.098,z:r.t.rz+1.784,w:1.476,d:.582,a:0});
    if(r.wing&&!r.n)chairs.push({kind:'bench',title:'商店窗边 · 落座',x:r.t.sign*3.286,z:4.141,w:2.44,d:1.103,a:0});
    if(r.open&&r.n&&!r.top&&r.t.open[1]===r.n)chairs.push({kind:'bench',title:'市集窗边 · 休息',x:-(r.t.sign||1)*(r.t.sign?3.54:3.162),z:r.t.sign?4.87:4.019,w:2.44,d:1.103,a:0});
    for(const o of chairs){
       if(o.office||!['stool','bench','high','arcSegment'].includes(o.kind))continue;
       const arc=o.kind==='arcSegment',line=o.kind==='bench',height=o.kind==='high'?1.478:arc?1.314:1.236;
       if(arc&&abs(o.a)<1.06)continue;
       const a=arc?o.a+PI:o.a,c=cos(a),s=sin(a);
       const label=r.wings?.[o.x>0?1:-1];
       const title=o.title||(r.open?'云顶双席 · 靠窗入座':'临窗 · '+(label||'景观餐室'));
       const X=r.x+o.x,Z=r.z+o.z;
       const project=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
       const valid=(x,z)=>{
          const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c;
          if(abs(u)>o.w*.5+.803||v>o.d*.5+.807||v< -o.d*.5-.766)return false;
          const endX=X+c*clamp(u,-o.w*.398,o.w*.398)+s*.103,endZ=Z-s*clamp(u,-o.w*.398,o.w*.398)+c*.103;
          return Interaction10.clear(x,r.y+1.535,z,endX,r.y+height,endZ)
       };
       const U=o.w*.5+.419,D=o.d*.5+.389;
       const sign=Math.sign(-o.x*c+o.z*s)||1;
       const opts=[[0,D],[U*sign,.162],[-U*sign,.162],[U*sign,-.13],[-U*sign,-.13],
          [o.w*.41,D],[-o.w*.41,D],[U*sign,D],[-U*sign,D],[U*sign,.373],[-U*sign,.373],[0,-D],[o.w*.43,-D],[-o.w*.43,-D],
          [U*sign,-D*.65],[-U*sign,-D*.65],[.594,.134],[-.594,.163]];
       const positions=[];
       for(const [u,v] of opts){
          const [x,z]=project(u,v);
          if(!available(x,z)||!valid(x,z)||positions.some(b=>hypot(b.x-x,b.z-z)<.914))continue;
          if(r.points.some(p=>p.kind!=='pause'&&p.kind!=='table'&&hypot(p.x-x,p.z-z)<.347))continue;
          const reach=()=>abs(P.y-r.y)<.254&&valid(P.x,P.z);
          const act=R8.action(x,r.y,z,.959,title,()=>pause(r,{x:o.x,z:o.z,a,height}),()=>abs(P.y-r.y)<.254,.297);
          act.reach10=reach;allActions.push(act);positions.push({x,z});
          if(!line&&positions.length===2||positions.length===3)break
       }
       r.seats.push({x:X,z:Z,y:r.y,a,w:o.w,d:o.d,edge:positions,title,kind:o.kind})
    }
 }
 function stock(r){
   if(r.restaurant&&!r.registered&&partial9.shopfront){partial9.shopfront.register(r.restaurant);r.registered=true}
 }
 function pause(r,b){
   const a=b?.a||0,u=b?.x||0,v=b?.z??3;
   return Trips.begin({kind:'twinRest104',title:r.city+' · '+r.name,buttons:[['KeyF','拍照',()=>Trips.snapshot(r.unit)],['KeyE','起身',()=>Trips.leave()]],
    tick(){Trips.status(r.unit,'拖动环顾城市，按 F 拍照。')},
    lens(){const s=Trips.active;Trips.camera(r.x+u+.112*sin(a),r.y+(b?.height||(b?.kind==='high'?1.478:1.239)),r.z+v+.112*cos(a),PI-a+s.pan,clamp(-.143+s.tilt,-1.04,.99),68)}
   })
 }
 function go(o,n){
   if(typeof o==='string')o=index.get(o);
   if(!o||!o.levels[n-1])return false;
   const from=o.levels.findIndex(r=>abs(P.y-r.y)<.82);
   if(from<0||hypot(o.stops[from].x-P.x,o.stops[from].z-P.z)>3.41)return false;
   return Lift10.ride({id:o.id,title:o.city+' · '+o.key+' 座 · '+o.name,stops:o.stops,from:from+1,to:n,
     half:1.115,depth:1.51,clearance:o.clearance,slack:1.04})
 }
 function select(o,i){
   const express=o.levels.filter(r=>r.open||o.wing&&(r.n===0||r.top));
   const text=r=>r.floor+'F　'+r.label;
   Trips.pick(o.name+' · '+o.key+' 座',o.city+'　现在 '+(i+1)+'F　直达与整栋楼层',express.map(r=>[
      text(r),r.n===i?'本层':r.top?'观景与餐厅':r.n?'步行换塔':'临街大厅',()=>go(o,r.floor),r.n===i]));
   const list=$('choice0')?.parentNode;
   if(!list)return;
   const all=document.createElement('div');
   all.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:7px;margin:12px 0';
   for(const r of o.levels){
      const b=document.createElement('button');
      b.style.cssText='text-align:left;white-space:normal;line-height:1.43;min-height:60px;padding:9px 11px;'+
         (r.n===i?'background:#145c52;color:#fff':r.restaurant?'background:#f2e3bf;color:#503a27':'background:#e8f3ee;color:#16463c');
      b.type='button';b.dataset.tower104=r.id;b.textContent=text(r);b.onclick=()=>{closeSheet();go(o,r.floor)};
      all.appendChild(b)
   }
   const heading=document.createElement('h3');heading.textContent='全部 '+o.levels.length+' 层';
   list.after(heading,all)
 }
 // A public floor is always behind clear glazing. Below the furniture
 // streaming tier, retain a single solid-colour mesh of its real interior
 // elevations. Never draw it on top of a live room.
 function middleDistance(r,parent){
    const g=R8.group('云庭 · '+r.t.key+' 座 '+r.floor+'F 透窗陈设',parent);
    const m=R8.model(g,false);
    const ink=0x22404a,white=0xffe5b7,wood=0xb47d54,green=0x406547;
    const color=[0x216457,0x395778,0xa34b38,0x335e71,0x3e7051,0x69404a,0x497d83,0x875030][r.host.variant];
    const draw=(o,u,y,v,w,h,d,col)=>m.panel(r.t.x+o.x+u*cos(o.a)+v*sin(o.a),r.h+y,r.t.z+o.z-u*sin(o.a)+v*cos(o.a),w,h,d,col,R8.plain,0,[0,o.a,0]);
    for(const o of r.parts){
       const {kind,w,h,d}=o;
       if(kind==='arcSegment'||kind==='stool'||kind==='high'){
          draw(o,0,.378,0,w,.397,d,color);
          draw(o,0,.757,-d*.405,w,.633,.092,wood)
       }else if(kind==='screen'||kind==='shelf'||kind==='pantry'||kind==='forum'||kind==='salon'){
          draw(o,0,h*.497,0,w,h*.979,d*.975,kind==='forum'?ink:o.mode===1?wood:color);
          const rows=kind==='screen'?1:3;
          for(let i=0;i<rows;i++)draw(o,0,h-.101-i*.578,0,w,.086,d+.021,i>0?wood:white)
       }else{
          const H=min(1.021,h);
          draw(o,0,H*.464,0,w-.054,H*.924,d-.049,kind==='planter'?wood:color);
          draw(o,0,H-.035,0,w,.083,d,white);
          if(h-H>.195)draw(o,0,(h+H)*.5,-d*.202,w*.812,h-H,d*.438,kind==='planter'?green:ink)
       }
    }
    m.end();g.visible=false;return g
 }
 function create(ctx,t,H,rings,first,second,bay,clear){
    const city=ctx.town.name,site=ctx.id,p=profile(ctx.town.key,t.key),wing=t.i>=4;
    const id=site+'-'+t.key;
    const o=t.office={id,site,city,key:t.key,...p,wing,levels:[],stops:[],clearance:t.lz-(t.z-t.rz)+.84};
    towers.push(o);index.set(id,o);
    const group=R8.group('云庭 · '+o.name,ctx.group.parent),shell=R8.model(group,false),spans=new Map();
    const point=ctx.at(t.x,0,t.z+t.rz-.863);
    o.entrance={x:point.x,y:point.y,z:point.z};
    if(!wing&&t.i<2){
       const p=ctx.at(0,0,18.019);o.entrance={x:p.x,y:p.y,z:p.z}
    }
    let length=0;
    o.pane=(i,a,b,c,d,code)=>{
       if(!spans.has(i))spans.set(i,{start:length,count:0});
       spans.get(i).count+=6;length+=6;
       shell.face(a,b,c,d,code,bay)
    };
    for(let n=0;n<t.n;n++){
       const top=n===t.n-1,open=t.open.includes(n),stop=ctx.at(t.x,H[n],t.stop),base=ctx.at(t.x,H[n],t.z);
       const seed=(ctx.variant+1)*809+t.i*193+n*13,floor=n+1;
       const groupNo=Math.floor(n/p.units.length);
       const unit=p.units[n%p.units.length],task=divisions[p.sector].split(' ')[groupNo%6];
       const name=top?'云冠观景餐厅':n===0?wing?'服务处与沿街店铺':'市民大厅':
          !wing&&n===first?'空中市集':!wing&&n===second&&t.i<2?'双桥画廊':unit+' · '+task;
       const r={id:id+'-'+floor,tower:id,city,site,sector:p.sector,name:p.name,unit,task,label:name,floor,n,top,open,wing,t,
          x:base.x,z:base.z,y:base.y,h:H[n],height:H[n+1]-H[n]-(wing?.237:.29),seed,shape:(seed+groupNo*3)%8,
          hand:(seed+n%3)%2?-1:1,stop:{x:stop.x,y:stop.y,z:stop.z,yaw:PI,pitch:-.056},points:[],host:ctx};
       if(!wing&&n===t.n-2&&t.n>14)r.label='天际餐厅 · '+unit;
       if(!open&&n)r.window=[rings[n],rings[n+1]];
       o.levels.push(r);o.stops.push(r.stop);floors.push(r);
       plan(r,rings[n],rings[n+1])
    }
    o.finish=()=>{
       shell.end();const skin=group.children[0],g=skin.geometry;
       const section=(name,material)=>{
          const view=new T.BufferGeometry();view.setIndex(g.index);
          for(const a of Object.keys(g.attributes))view.setAttribute(a,g.attributes[a]);
          view.boundingSphere=g.boundingSphere;
          const obj=R8.draw(group,view,material,name,false);return obj
       };
       const middle=section('云庭 · 可见楼层',clear),after=section('云庭 · 上段',bay);
       const set=(mesh,start,count)=>{mesh.visible=count>0;mesh.geometry.setDrawRange(start,count)};
       const base=ctx.at(t.x,0,t.z);
       const origin=ctx.at(0,11,0),spanX=ctx.town.eastCourt?84:0;
       const clearRooms=o.levels.filter(r=>r.open||r.n===0);
       for(const r of clearRooms){
          r.silhouette1042=middleDistance(r,group);
          if(r.roof104)r.dome1042=Math.max(...r.roof104.flat().map(p=>p[1]))-r.h+2.611
       }
       o.update=(camera,q,candidates)=>{
          const eye=camera.position,dx=eye.x-base.x,dz=eye.z-base.z,dy=eye.y-base.y;
          // Match CitySquares10's actual shifted lot and distance switch.
          const R=clamp(eye.x-origin.x,0,spanX),cut=q===0?363:487;
          group.visible=(eye.x-origin.x-R)**2+(eye.z-origin.z)**2+(eye.y-origin.y)**2<cut*cut;

          if(group.visible&&abs(dx)<72&&abs(dz)<72&&dy>=-14&&dy<=H[t.n]+17){
             const inside=abs(dx)<t.rx-.06&&abs(dz)<t.rz-.06;
             for(const r of o.levels){
                const h=eye.y-r.y;
                const roof=r.dome1042||r.height+.195;
                if(inside?h<-.09||h>=roof:h<1.61-(q===0?3.122:5.08)||h>max(roof,1.61+(q===0?3.122:5.08)))continue;
                const d=hypot(max(abs(dx)-t.rx,0),max(abs(dz)-t.rz,0),h-1.56);
                if(d>(q===0?23:q===1?37:53))continue;
                const car=typeof Lift10!=='undefined'&&Lift10.state;
                if(car?.phase==='cruise'&&abs(car.localY-car.stops[car.to-1].y)>6&&abs(car.localY-car.stops[car.from-1].y)>6)continue;
                candidates.push({r,d,inside,level:h>=0&&h<roof});
             }
          }
       };
       o.cut=()=>{
          for(const r of clearRooms)r.silhouette1042.visible=group.visible&&!active.has(r);
          if(!group.visible)return;
          let lo=length,hi=0;
          for(const [n,span] of spans)if(active.has(o.levels[n])){
             lo=min(lo,span.start);hi=max(hi,span.start+span.count)
          }
          hi=max(hi,lo);
          set(skin,0,lo);set(middle,lo,hi-lo);set(after,hi,length-hi)
       };
       delete o.pane;delete o.finish
    };
    return o
 }
 // One attendant follows the occupied room. The chair and the standing
 // bay are surveyed once; the rig never owns the collision or the button.
 let clerk=null,desk=null;
 function attendant(r){
    if(!r||!r.clerk||typeof makeActor!=='function'||typeof Pedestrian10==='undefined'){
       if(clerk)clerk.root.visible=false;desk=null;return
    }
    if(!clerk){
       clerk=makeActor('host',['#285b63','#dfc996','#243e4b',.984],'attendant');
       clerk.root.name='云庭 · 窗口值班员';scene.add(clerk.root)
    }
    if(desk!==r){clerk.identify(r.seed*.067);desk=r}
    const time=state.time,s=r.clerk;
    const pose=Pedestrian10.pose(clerk,r,time,s.x,s.y,s.z,0,clerk.scale,Pedestrian10.style('host'),.338,0,r.standing?0:.514);
    const serving=Trips.active?.kind==='twinOffice104';
    clerk.root.visible=true;Pedestrian10.sync(clerk,pose);
    clerk.pose(time,0,false,r.standing?'':'休息',serving?-.076:.156,serving,0,0);
    Pedestrian10.finish(clerk,pose,!serving,true)
 }
 function update(camera,q=2){
    const list=[];
    for(const o of towers)o.update(camera,q,list);
    list.sort((a,b)=>Number(b.inside)-Number(a.inside)||Number(b.level)-Number(a.level)||a.d-b.d);
    const limit=list[0]?.inside?[2,3,5][q]:[4,6,9][q];
    const wanted=new Set(list.slice(0,limit||6).map(v=>v.r));
    for(const r of active)if(!wanted.has(r)){
       r.live.node.removeFromParent();r.live=null;active.delete(r)
    }
    for(const {r,d} of list){
       if(!wanted.has(r))continue;
       const tier=q&&d<(q===1?7.2:12.2)?1:0;
       const key=r.id+'@'+tier;
       if(r.live?.key===key)continue;
       if(r.live)r.live.node.removeFromParent();
       let view=loaded.get(key);
       if(!view)view=TwinRooms104.build(r,tier);
       loaded.delete(key);loaded.set(key,view);
       view.key=key;r.live=view;active.add(r);stock(r);r.host.group.add(view.node)
    }
    const cap=q===0?6:q===1?9:13;
    for(const [k,v] of loaded)if(loaded.size>cap&&!v.node.parent){v.dispose();loaded.delete(k)}
    for(const o of towers)o.cut();
    const first=list[0];
    attendant(first&&first.inside&&first.d<9&&hypot(camera.position.x-first.r.clerk.x,camera.position.z-first.r.clerk.z)<(q?14:8)?first.r:null)
 }
 detailCallbacks.push(update);
 function survey(){
    return floors.map(r=>({id:r.id,tower:r.tower,site:r.site,key:r.t.key,city:r.city,name:r.name,floor:r.floor,label:r.label,unit:r.unit,task:r.task,sector:r.sector,
       centre:[r.x,r.y,r.z],rooms:r.wings,stop:r.stop,points:r.points.map(p=>({kind:p.kind,title:p.title,x:p.x,y:p.y,z:p.z})),
       catering:r.diningPlan,express:r.open,restaurant:r.restaurant?.id,goods:r.restaurant?.goods.map(g=>g.key),shape:r.shape}))
 }
 function links(ctx,lots,g,H,i,j){
    TwinRooms104.links(ctx,lots,g,H,i,j,bridges);
    for(const o of towers)if(o.site===ctx.id)for(const r of o.levels){forum(r);seatEdges(r)}
 }
 return {create,links,select,go,towers,floors,bridges,index,allActions,survey,update,housing:TwinDesk104.housing,
   stats:()=>({cached:loaded.size,visible:active.size,focus:Array.from(active,r=>r.id)}),
   seatMap:()=>floors.map(r=>({id:r.id,seats:r.seats})),
   find:id=>index.get(id)||floors.find(r=>r.id===id),
   addresses:()=>towers.map(o=>({id:o.id,site:o.site,key:o.key,city:o.city,name:o.name,sector:o.sector,
      entrance:o.entrance,n:o.levels.length,stops:o.stops,express:o.levels.filter(r=>r.open).map(r=>r.floor)}))
 }
})();
