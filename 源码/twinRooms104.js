// 云庭 • layered public interiors. Heavy fittings are built only for the
// visible floor cache. Mechanical exhibits keep their real world position.
const TwinRooms104=(()=>{
 const {plain,brushed,oak,wool,travertine,softGlass,shadedGlass}=R8;
 const white=0xfff4dc,gold=0xdfb976,ink=0x203741,wood=0xa26439,ash=0xdeb785,flax=0xe4caa4,rose=0xc76f50,sky=0x8cc3bc;
 const colors=[0x216457,0x395778,0xa34b38,0x335e71,0x3e7051,0x69404a,0x497d83,0x875030];
 const sides=[-1,1],beam=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 beam.userData.islandLight=true;beam.name='云庭 · 暮光灯槽';
 detailCallbacks.push(()=>{const n=nightMix.value;beam.color.setRGB(.96+n*.43,.919+n*.224,.849+n*.108)});
 const equipment={
   civic:'会务排程钟',home:'日照模型台',plan:'街廓高度尺',material:'装配样板台',tax:'联票核印机',budget:'预算配平台',
   monitor:'环境采样仪',energy:'热网流量阀',water:'水泵调流阀',media:'广播电平表',forest:'年轮观察仪',marine:'航向罗盘'
 };
 const style=sector=>['home','plan','material'].includes(sector)?1:['tax','budget'].includes(sector)?2:sector==='forest'||sector==='monitor'?3:0;
 const instrument=sector=>equipment[sector]||'馆藏分检台';
 // Two coupled plant circuits. The blue primary pointer and red auxiliary
 // hand move independently. Both outputs and their sum must be in balance.
 function circuits(r,p){
    const electric=r.sector==='energy',title=electric?'储能并网调度':'双泵配水',positions=[0,0];
    let pass=0,selected=0,note='';
    const desired=()=>[1+(r.seed+pass*3)%5,2+(r.seed*3+pass*2)%5];
    const redraw=()=>{
       const goal=desired(),a=positions[0],b=positions[1],total=goal[0]+goal[1],sum=a+b;
       r.live?.adjust?.(a,goal[0],b,goal[1]);
       if(pass===3){Trips.status('三个班次已平衡','按空格重新演练，按 E 离开。',1);return}
       const unit=electric?'格':'吨',first=electric?'风电':'山泉',second=electric?'储能':'水库';
       Trips.status('第 '+(pass+1)+' 班　供给 '+sum+' / '+total+unit+'，其中'+first+'要有 '+goal[0]+unit,
        (selected===0?'▶ ':'')+first+' '+a+'　'+(selected===1?'▶ ':'')+second+' '+b+'　'+note,pass/3)
    };
    const move=d=>{positions[selected]=clamp(positions[selected]+d,0,9);note='';redraw()};
    const lock=()=>{
       if(pass===3){pass=selected=positions[0]=positions[1]=0;note='';return}
       if(!desired().every((n,i)=>n===positions[i])){note='核对总量与主路';return}
       pass++;note='已记录';selected=0;redraw()
    };
    return Trips.begin({title,kind:'twinFlow104',buttons:[['KeyA','减量',()=>move(-1)],['KeyD','增量',()=>move(1)],['KeyC','切换回路',()=>{selected=1-selected}],
      ['Space','确认供给',lock,'main'],['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave()]],
      tick:redraw,lens(){const s=Trips.active;Trips.gaze(new V(r.x+p.tx+s.pan*.192,r.y+1.541+s.tilt*.16,r.z+p.tz+1.315),new V(r.x+p.tx,r.y+1.326,r.z+p.tz),52)}})
 }
 function broadcast(r,p){
    const title='播音台 · 三路混音',faders=[2,2,2],goal=[6,3,1].map((n,i)=>n+(r.seed+i)%2);
    let i=0,result=false,notice='';
    const shift=n=>{faders[i]=clamp(faders[i]+n,0,8);notice='';result=false};
    return Trips.begin({title,kind:'twinAudio104',buttons:[['KeyA','降低',()=>shift(-1)],['KeyD','推高',()=>shift(1)],['KeyC','下一路',()=>i=(i+1)%3],
       ['Space','确认推子',()=>{result=goal.every((n,j)=>n===faders[j]);notice=result?'电平校验完成':'对照各路目标重新调整'},'main'],['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave()]],
       tick(){r.live?.mix?.(faders,goal);Trips.status('播音 / 环境 / 回传　目标 '+goal.join(' · '),
          ['播音','环境','回传'].map((s,j)=>(i===j?'▶':'')+s+' '+faders[j]).join('　')+'　'+notice,result?1:goal.filter((n,j)=>n===faders[j]).length/3)},
       lens(){Trips.gaze(new V(r.x+p.tx,r.y+1.74,r.z+p.tz+1.13),new V(r.x+p.tx,r.y+1.256,r.z+p.tz),54)}
    })
 }
 function operate(r,p){
    if(r.sector==='water'||r.sector==='energy')return circuits(r,p);
    if(r.sector==='media')return broadcast(r,p);
    const type=style(r.sector),kind=instrument(r.sector),title=r.floor+'F · '+kind;
    let a=0,step=0,view=0,message='';
    const run=()=>{
       const goal=(r.seed+step*5+3)%12;
       r.live?.adjust?.(a,goal,step);
       const hints=['转动指针，对齐金色刻度','调整模型，让屋脊碰到黄铜标尺','将盖印头移到金色校验线','调焦，让取样圈对准样本标线'];
       Trips.status(step===3?'三组已校准 · '+kind:'第 '+(step+1)+' 组　目标 '+(goal+1)+'　当前 '+(a+1),step===3?'按空格重开，按 F 收进纪念册':message||hints[type],step/3)
    };
    const turn=n=>{if(step<3){a=(a+n+12)%12;message='';run()}};
    const submit=()=>{
       if(step===3){a=step=0;message=''}
       else if(a===(r.seed+step*5+3)%12){step++;message='记录已收好'}
       else message='刻度未重合，请继续调节';
       run()
    };
    return Trips.begin({kind:'twinInstrument104',title,buttons:[['KeyA','减一格',()=>turn(-1)],['KeyD','加一格',()=>turn(1)],
      ['Space','校准',submit,'main'],['KeyC','换角度',()=>view=1-view],['KeyF','记录',()=>Trips.snapshot(title)],['KeyE','离开',()=>Trips.leave()]],
      tick:run,lens(){const s=Trips.active,t=view?.52:0,x=r.x+p.tx,y=r.y+1.338,z=r.z+p.tz;
         Trips.gaze(new V(x+1.242*sin(t+s.pan),y+.382+clamp(s.tilt,-.31,.627),z+1.242*cos(t+s.pan)),new V(x,y,z),58)
      },free(){r.live?.adjust?.(0,0,0)}})
 }
 const exhibits={stack:'流动书岛',assembly:'圆席议事厅',grove:'山林样地',hydro:'循环水站',sail:'双帆与海浪',block:'社区剖面',leaf:'城市折页'};
 const texts={
  stack:['每层书车的书脊朝向走道。借阅台可以翻开岛上的二十四篇故事。','在灯下找一本蓝色书脊的小志。','从书车侧面看前后两列，窄框方便从短边推行。'],
  assembly:['两弧议席面向中央，后排保留记录通道。','一楼的来信窗口可把居民的请求转交相应机构。','黄铜圆环指向各区代表的位置。'],
  grove:['样地沿高度分层，保护低矮的林下植被。','迎光的外缘保留新苗，内圈让乔木连成树冠。','观察窗边的树影，挑选不同高度的苗木。'],
  hydro:['蓝色回路连接储水仓，铜色回路示意热量转移。','观察两根回流管怎样绕过主泵。','阀门负责调配流量，去工作台试着对齐刻线。'],
  sail:['前后两片受风面留有空隙，桅杆和帆脚共同支撑曲面。','从低处看不同帆脚的高度。','沿水面方向寻找两船体间的狭长通道。'],
  block:['三栋楼错开朝向，把最亮的一侧留给街心庭院。','短楼盖的木色遮檐对应街道商铺。','从上面看，长廊把两栋房屋连在一起。'],
  leaf:['沿折页寻找从旧码头到新城的时间顺序。','深浅两个面分别对应原始手稿和整理后的目录。','铜线从第一页延伸到最后一页，记下城市变迁。']
 };
 function visit(r,id,z){
   let i=0;
   const title=exhibits[id],views=[[0,1.634,1.768],[-.873,1.256,1.43],[.426,2.167,1.14]];
   return Trips.begin({kind:'twinExhibit104',title,buttons:[['KeyA','上一景',()=>i=(i+2)%3],['KeyD','下一景',()=>i=(i+1)%3],['KeyF','拍照',()=>Trips.snapshot(title)],['KeyE','返回',()=>Trips.leave()]],
      tick(){Trips.status(title+'　'+(i+1)+' / 3',texts[id][i])},
      lens(){const a=views[i];Trips.gaze(new V(r.x+a[0],r.y+a[1],r.z+z-a[2]),new V(r.x,r.y+1.099,r.z+z),61)}})
 }
 function meal(r,x,z,seats){
    let seat=0;
    const title=r.city+' · 云冠观景餐厅';
    return Trips.begin({title,kind:'twinTable104',buttons:[['KeyC','换座',()=>seat=(seat+1)%seats.length],
       ['KeyR','餐厅服务',()=>{Trips.leave(true);Life9.open('service','restaurant')}],
       ['KeyF','留影',()=>Trips.snapshot(title)],['KeyE','起身',()=>Trips.leave()]],
       tick(){Trips.status('观景餐厅　'+(seat+1)+' 号席','按 C 换座看天际线。餐台今天供应'+r.restaurant.goods.map(v=>civicSpec.items[v.key].name).join('、')+'。')},
       lens(){const s=Trips.active,b=seats[seat];Trips.camera(r.x+b.x+.082*sin(b.a),r.y+b.height,r.z+b.z+.082*cos(b.a),PI-b.a+s.pan,clamp(-.247+s.tilt,-1,1),69)}
    })
 }
 function terrace(r){
    let lens=0;
    const title=r.city+' · 露天眺台';
    return Trips.begin({kind:'twinScope',title,scope104:true,
      buttons:[['KeyQ','调焦',()=>lens=(lens+1)%3],['KeyF','拍照',()=>Trips.snapshot(title)],['KeyE','收镜',()=>Trips.leave()]],
      tick(){Trips.status(title,'拖动环顾  ·  Q 调焦  ·  F 拍照')},
      lens(){const s=Trips.active;Trips.camera(r.x+1.044,r.y+1.643,r.z+r.t.rz+2.131,PI+s.pan,clamp(-.239+s.tilt,-1.24,1.11),[57,34,16][lens])}})
 }
 const foilMaterial=(()=>{
    let mat;
    return ()=>{
       if(mat)return mat;
       const texture=R8.canvasTexture(1024,1024,(g,W,H)=>{
          for(let i=0;i<24;i++){
             const w=W/12,h=H/2,x=i%12*w,y=i>11?h:0;
             const title=TwinDesk104.books[i][0];
             g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
             g.fillStyle=['#813d32','#224644','#b97d43','#384c74','#924359','#47553a'][i%6];
             g.fillRect(x,y,w,h);
             for(let j=0;j<w;j++){g.fillStyle=j%3?'#fcd5a107':'#24190908';g.fillRect(x+j,y,1,h)}
             g.fillStyle='#efd5a1';
             for(let t of [.057,.069,.841,.863])g.fillRect(x+.07*w,y+t*h,.86*w,3.5);
             g.textAlign='center';g.font='bold 39px "PingFang SC",sans-serif';
             const a=[...title];
             a.forEach((b,j)=>g.fillText(b,x+.5*w,y+93+j*min(48,314/a.length),w*.819));
             g.font='bold 26px Georgia';g.fillText(String(101+i),x+w/2,y+.945*h,w*.862);
             g.restore()
          }
       },'云庭 · 书脊烫箔');
       mat=R8.phong('纸背与布纹书脊',0xffffff,19,0x282119,{map:texture});
       return mat
    }
 })();
 function build(r,tier){
   const g=new T.Group();g.name=r.name+' · '+r.floor+'F '+r.label;
   g.position.set(r.t.x,r.h,r.t.z);
   const m=R8.model(g,false),models=[],resources=[],c=colors[(r.t.i+r.host.variant+(r.shape>>1))%8],tone=colors[(r.host.variant+3*r.t.i)%8];
   const kit=(...v)=>models.push(v),H=r.height,n=r.n,seed=r.seed,k=r.shape;
   const view={node:g,dispose(){g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh&&!o.userData.isArt104)o.geometry.dispose()});for(const o of resources)o.dispose()}};
   // Intersect each pendant cable with its surveyed crown triangle.
   function ceiling(x,z){
      if(!r.roof104)return H-.021;
      x+=r.t.x;z+=r.t.z;
      for(const [a,b,c] of r.roof104){
         const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2],d=ux*vz-uz*vx;
         if(abs(d)<1e-7)continue;
         const du=((x-a[0])*vz-(z-a[2])*vx)/d,dv=((z-a[2])*ux-(x-a[0])*uz)/d;
         if(du>=-.0001&&dv>=-.0001&&du+dv<=1.0001)return a[1]+du*(b[1]-a[1])+dv*(c[1]-a[1])-r.h-.247
      }
      return H
   }
   function hang(x,z,h){
      const Y=ceiling(x,z);
      if(Y>h+.01)m.pole([x,h,z],[x,Y,z],.013,gold,brushed,6)
   }
   function shade(o){
      const {x,z}=o,style=r.host.variant,flip=r.t.i%2?1:-1;
      const h=r.top&&!r.wing?3.011:min(H-.461,2.939);
      const D=o.w<1?.653:.847;
      const shape=style===1||style===4||style===7?0:style===2||style===5?1:2;
      if(!shape){
         // Pleated paper, sailcloth, or a shallow fan of timber leaves.
         const n=style===7?15:style===1?21:9;
         const pt=(j,u,l)=>{
            const a=j*TAU/n,b=a+flip*u*(style===4?.711:.259),R=.181+u*D;
            return [x+R*cos(b),h+.262-.417*u+l*(.086+.068*u)+.108*cos(a*3)*u,z+R*sin(b)*.797]
         };
         for(let i=0;i<n;i++){
            for(let q=0;q<6;q++){
               const a=q/6,b=a+1/6;
               m.face(pt(i,a,0),pt(i,b,0),pt(i+.438,b,1),pt(i+.438,a,1),i%2?white:ash,wool);
               m.face(pt(i+.438,a,1),pt(i+.438,b,1),pt(i+.89,b,0),pt(i+.89,a,0),i%2?tone:wood,oak);
               if(!(i%2))m.pole(pt(i,a,0),pt(i,b,0),.012,white,beam,5)
            }
         }
         hang(x,z,h+.244);m.disc(x,h+.166,z,.202,.187,white,beam,21)
      }else if(shape===1){
         for(let j=-4;j<=4;j++){
            const X=x+j*.209,Z=z+sin(j*1.139)*.328,y=h-.117+cos(j*.784+seed)*.229;
            hang(X,Z,y);
            m.disc(X,y,Z,.077,.276,j%2?gold:tone,brushed,10);
            m.disc(X,y-.215,Z,.069,.231,white,beam,12)
         }
      }else{
         for(let j=0;j<3;j++){
            const Y=h+.21*j-.231,R=D-.168*j;
            m.hoop(x,Y,z,R,.034,j===1?tone:gold,brushed,'y',32);
            m.hoop(x,Y-.042,z,R,.017,white,beam,'y',32);
            for(let k=0;k<3;k++){
               const q=k*TAU/3+j*.56;hang(x+R*cos(q),z+R*sin(q),Y+.018)
            }
         }
      }
   }
   const spines=[],coords=[],idx=[];
   function spine([x,y,z],w,h,id,a){
      if(!tier)return;
      const start=spines.length/3;
      for(let j of [0,1])for(let i of [0,1]){
         spines.push(x+(i-.5)*w*cos(a),y+(j-.5)*h,z-(i-.5)*w*sin(a));
         coords.push((id%12+.012+.976*i)/12,(1-Math.floor(id/12)+.008+.984*j)/2)
      }
      idx.push(start,start+1,start+2,start+2,start+1,start+3)
   }
   function cover(){
      if(!spines.length)return;
      const mesh=new T.BufferGeometry();
      mesh.setAttribute('position',new T.Float32BufferAttribute(spines,3));
      mesh.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
      mesh.setIndex(idx);mesh.computeVertexNormals();mesh.computeBoundingSphere();
      R8.draw(g,mesh,foilMaterial(),'窗前书墙 · 题签',false)
   }
   function paper(x,y,z,w,h,label,paint,a=0,pitch=0,wide=512){
      const width=tier?wide:256,height=Math.round(width*h/w);
      const tex=R8.canvasTexture(width,height,(p,W,D)=>paint(p,W,D),label);
      const card=R8.printOn(g,tex,x,y,z,w,h,a,false,pitch);
      card.material.emissive?.setRGB(.032,.033,.031);resources.push(tex,card.material);
      return fn=>{fn(tex.image.getContext('2d'),width,height);tex.needsUpdate=true}
   }
   const heading=(x,y,z,w,label,line,a=0)=>{
      paper(x,y,z,w,w*.248,label,(p,W,D)=>{
         p.fillStyle='#163e43';p.fillRect(0,0,W,D);p.fillStyle='#d9b980';p.fillRect(W*.04,D*.146,W*.011,D*.708);
         p.font='bold '+Math.round(W*.073)+'px "PingFang SC",sans-serif';p.fillStyle='#fff7d9';p.fillText(label,W*.091,D*.477,W*.867);
         p.font='500 '+Math.round(W*.039)+'px sans-serif';p.fillStyle='#cde6dc';p.fillText(line,W*.091,D*.824,W*.873)
      },a)
   };
   function local(o){
      const {x,z,a}=o,C=cos(a),S=sin(a);
      const p=(u,y,v)=>[x+C*u+S*v,y,z+C*v-S*u];
      return {p,B:(u,y,v,w,h,d,col,mat=oak,tilt=0)=>m.panel(...p(u,y,v),w,h,d,col,mat,0,[tilt,a,0]),
         R:(A,B,d,col=gold,mat=brushed)=>m.pole(p(...A),p(...B),d,col,mat,7),
         F:(A,B,C,D,col,mat=wool)=>m.face(p(...A),p(...B),p(...C),p(...D),col,mat)}
   }
   function plinth(o){
      const {B}=local(o),W=o.w,D=o.d;
      B(0,.09,0,W-.143,.171,D-.162,ink);
      B(0,.478,0,W-.055,.671,D-.093,wood);
      const steps=Math.floor(W/.117);
      for(let i=0;i<steps;i++)B((i-(steps-1)/2)*.112,.491,D*.5-.032,.039,.617,.039,ash);
      B(0,.827,0,W-.041,.053,D-.042,white,beam);
      B(0,.902,0,W,.098,D,white,travertine)
   }
   function screen(o){
      const {p,B,R,F}=local(o),H=o.h,W=o.w,L=W*.5,S=o.mode;
      const tick=clamp(Math.round(W/.136),4,48);
      const tint=(k%3===2?rose:c);
      B(0,.114,0,W,.228,o.d,wood);B(0,H-.068,0,W,.132,o.d,ash);
      for(const side of sides){
         B(side*(L-.031),H/2,0,.064,H,o.d,gold,brushed);
         B(0,H-.161,side*(o.d*.5-.014),W-.065,.043,.026,white,beam)
      }
      if(S===0){
         // Pleated acoustic textile with a contrast woven band.
         const pt=(i,t)=>[W*(i/(tick*3)-.5),.214+(H-.383)*t,.052*cos(PI*i/3+t*.689)];
         for(let i=0;i<tick*3;i++)for(let j of [0,.126,.161]){
            const h=j===0?.126:j===.126?.161:1;
            F(pt(i,j),pt(i+1,j),pt(i+1,h),pt(i,h),j===.126?gold:k%2?flax:tint)
         }
      }else if(S===1){
         B(0,H*.501,0,W-.07,H-.349,.059,sky,shadedGlass);
         for(let i=0;i<tick;i++){
            const u=(i-(tick-1)*.5)*W/tick,lo=.737+.197*sin(i*.519);
            for(let dir of sides){
               B(u,(lo+.218)/2,dir*.05,W/tick-.004,lo-.218,.027,tint);
               B(u,lo+.02,dir*.051,W/tick-.002,.047,.029,gold,brushed)
            }
            if(i%3===1)B(u,H*.5,0,.029,H-.276,.129,ash)
         }
      }else if(S===2){
         B(0,H*.5,-.048,W,H-.253,.039,tint);
         for(let i=0;i<=tick;i++){
            const u=(i-tick/2)*(W-.194)/tick,q=Math.max(.18,sin(i*PI/tick));
            R([u,.206,.033],[u*.845,H-.185,.053],.013+.014*q,i%5?ash:white,i%5?oak:beam)
         }
      }else{
         const count=Math.max(1,Math.round(W/1.336)),w=W/count;
         for(let j=0;j<count;j++){
            const x=w*(j+.5)-L,r=w*.391,y=H-r-.234;
            for(const side of sides)B(x+side*(w*.5+r)*.5,y*.5,0,w*.5-r,y,o.d-.02,wood);
            const q=(u,d)=>[x+r*cos(u),y+r*sin(u),d];
            for(let i=0;i<16;i++){
               const a=i*PI/16,b=a+PI/16;
               F(q(a,.17),q(a,-.17),q(b,-.17),q(b,.17),ash,oak);
               for(let s of sides){
                  const A=q(a,s*.169),B=q(b,s*.169);
                  F(A,B,[B[0],H-.166,B[2]],[A[0],H-.166,A[2]],tint,oak);
                  R(A,B,.014,white,beam)
               }
            }
            B(x,.648,0,w-.056,.897,.136,c);B(x,1.131,0,w-.046,.071,.341,ash);
            if(w>.671)for(let i=-2;i<=2;i++){
               const U=x+i*.087,h=.236+.141*R8.hash(seed+i,j);
               B(U,1.168+h*.5,0,.081,h,.186,colors[(seed+j*3+i)%8],wool);
               for(let l of sides)B(U,1.251,.097*l,.058,.014,.007,white,plain)
            }
         }
      }
   }
   function shelf(o){
      const {p,B,R}=local(o),h=o.h,w=o.w;
      const archive=r.sector==='archive',books=r.sector==='library'||archive||o.style===0;
      const count=books?max(5,Math.floor(h/.381)):3;
      B(0,h/2,-.207,w,h,.079,ink);
      for(const s of sides)B(s*(w/2-.032),h/2,0,.062,h,.485,ash);
      for(let j=0;j<=count;j++){
         const Y=.082+j*(h-.123)/count;
         B(0,Y,0,w,.065,.503,wood);
         if(j)B(0,Y-.057,.172,w-.054,.038,.055,white,beam);
         if(j===count)break;
         if(books){
            let X=-w/2+.084;
            for(let i=0;X<w/2-.142&&i<42;i++){
               const u=R8.hash(i+seed,j),W=archive?.195:.057+.064*u,H=.212+.112*R8.hash(i,j+seed);
               if(X+W>w/2-.06)break;
               B(X+W*.5,Y+.036+H*.5,.027,W-.006,H,.294,archive?i%2?flax:ash:colors[(i+j+seed)%8],wool);
               B(X+W*.5,Y+.112,.177,W*.73,archive?.063:.017,.007,archive?white:gold,plain);
               if(tier&&i%2)B(X+W*.5,Y+.239,.178,W*.611,.012,.009,white,plain);
               if(!archive)spine(p(X+W*.5,Y+.036+H*.5,.186),W-.007,H,Math.floor(24*R8.hash(seed+i,j)),o.a);
               X+=W
            }
         }else if(r.sector==='forest'||r.sector==='monitor'||o.style===2){
            const N=Math.floor(w/.389);
            for(let i=0;i<N;i++){
               const x=w*(i+.5)/N-w/2,S=.249+.117*sin(i*2.187+j);
               m.disc(...p(x,Y+.084,0),.142,.107,wood,oak,12);
               m.disc(...p(x,Y+.161,0),.121,.066,sky,softGlass,12);
               m.disc(...p(x,Y+.143+S*.5,0),.113,S,sky,softGlass,16);
               m.disc(...p(x,Y+.143+S,0),.12,.036,gold,brushed,14);
               for(let l=-1;l<=1;l++)R([x,Y+.144,0],[x+.063*l,Y+.124+S*(.748+l*.114),.01],.036,l?0x619562:rose,plain)
            }
         }else{
            for(let j2=-2;j2<=2;j2++){
               const u=j2*(w-.18)/5;
               B(u,Y+.194,.031,(w-.271)/5,.273,.34,j2%2?flax:c);
               B(u,Y+.212,.212,(w-.333)*.117,.045,.041,gold,brushed);
               if(j2%2)B(u,Y+.373,.094,(w-.315)/5,.063,.218,white,wool)
            }
         }
      }
   }
   function plant(o){
      const {p,B}=local(o);
      B(0,.276,0,o.w,.531,o.d,ash);
      B(0,.547,0,o.w+.011,.063,o.d+.008,gold,brushed);
      B(0,.586,0,o.w-.063,.02,o.d-.064,0x4b3931);
      for(let i=0;i<18;i++){
         const u=(i/18-.5)*(o.w-.477),a=i*2.397,z=.22*sin(a),h=.48+.49*R8.hash(i,seed);
         const at=(t,s)=>p(u+.212*t*t*cos(a)+s*.083*sin(a)*sin(PI*t),.584+t*h-.274*t**3,z+.181*t*t*sin(a)+s*.068*cos(a)*sin(PI*t));
         for(let j=0;j<6;j++)m.face(at(j/6,1),at(j/6,-1),at((j+1)/6,-1),at((j+1)/6,1),[0x41654a,0x67916d,0x879d4c][i%3],plain)
      }
   }
   function homeDoor(){
      const z=r.t.lz-r.t.z,h=r.wing&&!n?4.83:min(3.18,H-.088);
      m.panel(0,h*.5,z+.011,3.484,h,.029,tone,oak);
      for(let s of sides){
         m.panel(s*.54,1.267,z+.042,1.069,2.532,.032,0x9d8a71,brushed);
         m.panel(s*1.159,1.308,z+.083,.083,2.594,.114,gold,brushed);
         m.panel(s*1.227,1.321,z+.098,.027,2.575,.063,white,beam);
         for(let i=0;i<4;i++)m.panel(s*(.086+.052*i),1.262,z+.069,.009,2.506,.021,gold,brushed)
      }
      m.panel(1.447,1.27,z+.107,.214,.454,.046,ink);
      for(let j of sides)m.pole([1.447,1.28+.095*j,z+.12],[1.447,1.28+.095*j,z+.159],.056,white,beam,13);
      heading(0,2.734,z+.097,1.512,r.t.key+' · '+r.floor+'F',r.unit+'  /  '+r.task)
   }
   if(!r.open)homeDoor();
   function island(o){
      const {x,z,w,style:id}=o;
      const a=R8.model(R8.group('窗前 · '+exhibits[id],g,x,0,z),false);
      const box=(...args)=>a.panel(...args);
      const frame=(r,y1,y2,base,col)=>{
         const p=(t,y)=>[r*sin(t),y,base+.302*cos(t)];
         for(let j=0;j<26;j++){
            const A=j*TAU/26,B=(j+1)*TAU/26;
            a.face(p(A,y1),p(A,y2),p(B,y2),p(B,y1),col,oak);
            a.face([0,y2,base],p(A,y2),p(B,y2),[0,y2,base],col,oak)
         }
      };
      frame(1.182,.003,.117,0,ink);
      frame(1.276,.111,.159,0,gold);frame(1.284,.159,.669,0,tone);
      frame(1.302,.668,.703,0,white);frame(1.334,.701,.787,0,ash);
      for(let i=-11;i<=11;i++){
         const s=i*.132;
         box(1.28*sin(s),.411,-.303*cos(s),.022,.482,.02,ash,oak)
      }
      heading(0,.412,z-.341,1.495,exhibits[id],r.floor+' F   /   '+r.unit,PI);
      if(id==='assembly'){
         for(let j=0;j<2;j++)for(let i=0;i<9;i++){
            const u=(i-4)*.313,X=(1.076-.257*j)*sin(u),Z=.273*cos(u)-j*.201;
            box(X,.887-j*.034,Z,.173,.184-j*.066,.119,i===4?rose:wood,oak,0,[0,.388*u,0]);
            box(X,1.014-j*.076,Z+.046,.142,.137,.033,c,wool,0,[0,.388*u,0])
         }
         for(let s of sides)box(.604*s,1.165,.16,.029,.728,.034,gold,brushed);
         a.hoop(0,1.427,.161,.369,.017,gold,brushed,'z',34);
         for(let j=0;j<8;j++){
            const u=j*PI/4;
            a.pole([.286*cos(u),1.427+.286*sin(u),.136],[.286*cos(u),1.427+.286*sin(u),.18],.044,white,beam,12)
         }
         a.pole([-.62,1.435,.202],[.62,1.435,.202],.019,wood,oak)
      }else if(id==='block'){
         for(let j=-2;j<=2;j++){
            const h=2+Math.round(3*R8.hash(j,seed)),u=j*.449,v=.119*cos(j*1.91);
            box(u,.787+.083*h,v,.334,.166*h,.247,sky,shadedGlass);
            for(let l=0;l<h;l++){
               box(u,.823+.166*l,v,.379,.044,.306,white,plain);
               for(let s of sides)box(u+.15*s,.887+l*.166,v-.124,.021,.19,.028,tone,oak)
            }
            box(u,.817+h*.166,v,.395,.057,.326,wood,oak)
         }
         box(.21,1.136,.027,1.364,.057,.124,gold,brushed)
      }else if(id==='hydro'){
         for(let j=-1;j<=1;j++){
            const x=j*.743,H=.45+.164*(j+1);
            a.disc(x,.782+H*.5,0,.205,H,sky,shadedGlass,20);
            a.disc(x,.777+H*.366,0,.182,H*.716,teal104,plain,19);
            for(let h of [.836,.799+H])a.disc(x,h,0,.223,.057,gold,brushed,19);
            for(let s of sides)a.pipe([[x,.8+H,s*.111],[x+.087,1.044+H,s*.11],[x+.337,.861+H,s*.127],[x+.338,.797,s*.129]],.026,s<0?rose:ink,brushed,7,18)
         }
      }else if(id==='stack'){
         // The catalogue is a real two-sided room at the end of the
         // aisle. Book spines turn around a luminous vertical reading dial.
         const HH=min(H-.222,3.09),CY=min(H-1.19,1.986);
         for(let s of sides){
            const X=.998*s;
            for(let d of sides)box(X+d*.294,(HH+.786)/2,0,.044,HH-.785,.518,wood,oak);
            for(let j=0;j<=6;j++){
               const Y=.814+(HH-.852)*j/6;
               box(X,Y,0,.602,.041,.498,ash,oak);
               if(j)box(X,Y-.038,-.154,.532,.019,.116,white,beam);
               if(j===6)break;
               for(let i=0;i<6;i++){
                  const u=X+(i-2.5)*.085,h=.197+.08*R8.hash(j*3+i,seed);
                  box(u,Y+.022+h*.5,-.026,.079,h,.303,colors[(i*3+j+seed)%8],wool);
                  spine([u,Y+.022+h*.5,z-.184],.076,h,(i+j+seed)%24,PI)
               }
            }
            box(s*.611,1.397,0,.047,1.228,.102,gold,brushed)
         }
         for(let i=0;i<3;i++)a.hoop(0,CY,.014,.548+.049*i,.014,i===1?white:gold,i===1?beam:brushed,'z',44);
         for(let j=0;j<31;j++){
            const t=j*TAU/31;
            box(.453*sin(t),CY+.453*cos(t),.016,.079,.157,.217,colors[(j+seed)%8],wool,0,[0,0,-t]);
            box(.472*sin(t),CY+.472*cos(t),-.096,.061,.014,.01,flax,plain,0,[0,0,-t])
         }
         a.hoop(0,CY,0,.359,.021,wood,oak,'z',42);
         box(0,.914,-.024,1.107,.228,.434,tone,oak);
         box(0,1.068,-.031,1.153,.081,.493,ash,oak);
         kit('book',0,1.111,z-.073,PI,1.499);
         for(let s of sides)kit('lamp',s*.443,1.109,z+.082,s>0?PI:0,.539);
         const base=HH-.779;
         kit('spandrel',0,base,z+.064,0,.982,.861,.611);
         for(let s of sides)box(s*1.264,(base+.787)/2,.018,.065,base-.716,.218,wood,oak);
      }else if(id==='grove'){
         // Five closed contours on one 787 mm cutaway. Each trunk starts
         // 2 mm below the top. Branches terminate inside the lobed crown.
         const base=.785,treeData=[];
         const contour=[0x9b6645,0xc08750,0xd0b671,0x809659,0x577851];
         for(let layer=0;layer<5;layer++){
            const w=1.219-.174*layer,offset=.119*layer-.177,h=.787+.041*layer;
            const edge=(j,s,dy)=>{
               const u=j/12-1,X=w*u+offset*(layer?.871:0);
               const r=(.183-.018*layer)*(1-.658*u*u)*(.944+.124*cos(j*1.109+layer));
               return [X,h+dy,.037*sin(6*u+layer*.433)+s*r]
            };
            for(let j=0;j<24;j++){
               const v=j+1;
               a.face(edge(j,-1,.041),edge(j,1,.041),edge(v,1,.041),edge(v,-1,.041),contour[layer],plain);
               for(let s of sides)a.face(edge(j,s,0),edge(v,s,0),edge(v,s,.041),edge(j,s,.041),contour[layer],oak)
            }
            for(let n of [0,24])a.face(edge(n,-1,0),edge(n,1,0),edge(n,1,.041),edge(n,-1,.041),contour[layer],oak)
         }
         function crown104(center,rad,j){
            const [x,y,z]=center,N=8;
            const point=(i,k)=>{
               const t=TAU*i/N;
               const D=rad*[.33,.879,1,.79,.31][k]*(.996+.118*sin(3*t+1.91*j+k*.32));
               return [x+D*cos(t),y+rad*((k-2)*.52+.079*sin(i*2.4+j)),z+.869*D*sin(t)]
            };
            const dyes=[0x214d39,0x3c734e,0x598951,0x8da85a,0xb1c570];
            for(let k=0;k<4;k++)for(let i=0;i<N;i++){
               const l=(i+1)%N;
               a.face(point(i,k),point(i,k+1),point(l,k+1),point(l,k),dyes[min(4,k+(i%3===1?1:0))],plain)
            }
            for(let k of [0,4])for(let u of [1,3,5])a.face(point(0,k),point(u,k),point(u+1,k),point(u+2,k),dyes[k],plain)
         }
         for(let j=-3;j<=3;j++){
            const x=j*.332,Z=.046*cos(j*1.16),Y=1.279+.283*R8.hash(j+12,seed)+.083*cos(j);
            const pt=t=>[x+t*.026*sin(j*2),base+(Y-base)*t,Z-.021*t];
            const radius=.128+.043*R8.hash(j+32,seed);
            a.pole(pt(0),pt(1),.021,wood,oak,9);
            crown104(pt(1),radius,j);
            for(let i=0;i<(tier?4:2);i++){
               const angle=i*2.397+j,q=pt(.571+.082*i);
               const end=[x+.112*cos(angle),Y-.157+.031*i,Z+.088*sin(angle)];
               const fork=[q[0]+.054*cos(angle),q[1]+.047,q[2]+.034*sin(angle)];
               a.pole(q,fork,.012,wood,oak,7);a.pole(fork,end,.009,wood,oak,6);
               crown104(end,radius*(.623+.049*i),j+i)
            }
            treeData.push({root:base,tip:Y,canopyBottom:Y-radius*.96})
         }
         view.trees104=treeData;
         for(let i=-1;i<=1;i++){
            const u=.704*i,y=1.031+.049*i;
            a.pole([u,.786,-.174],[u,y,-.193],.009,gold,brushed,6);
            box(u,y,-.193,.458,.119,.024,ink,oak);
            heading(u,y,z-.21,.414,['谷地灌丛','次生林带','山脊乔木'][i+1],['LOWLAND','MID SLOPE','RIDGE'][i+1],PI)
         }
      }else if(id==='sail'){
         for(let s of sides){
            const x=.537*s;
            a.pole([x-.342,.798,0],[x-.342,1.808,0],.012,brushed104,brushed);
            const point=(u,v)=>[x-.329+.694*u,.878+v*(.91-.882*u),.182*sin(PI*u)];
            for(let i=0;i<23;i++){
               const l=i/23,h=(i+1)/23;
               a.face(point(l,0),point(l,1),point(h,1),point(h,0),i===5?gold:s<0?white:sky,wool)
            }
            for(let j of sides)a.pole([x-.427,.823,.123*j],[x+.442,.82,.123*j],.052,wood,oak,14)
         }
      }else{
         for(let i=0;i<10;i++){
            const u=i*.212-.944,h=.536+.185*sin(i*.827+seed*.14);
            box(u,.79+h/2,0,.242,h,.028,i%2?sky:flax,wool,0,[0,i%2?.519:-.519,0]);
            for(let j=0;j<4;j++)box(u,.878+.072*j,-.079,.127-.011*j,.015,.012,tone,oak)
         }
      }
      a.end();
      if(!r.open){
         m.panel(0,H-.229,z,3.147,.102,.504,wood,oak);
         for(let i of [-1,0,1])m.disc(i*.894,H-.316,z-.151,.093,.076,white,beam,13)
      }
   }
   const teal104=0x2e787a,brushed104=0x524539;
   function restaurant(o){
      const {x,z,a,w,d,style}=o,{B,p,R,F}=local(o);
      const item=(key,u,h,v,turn=0,s=1)=>kit(key,...p(u,h,v),a+turn,s);
      const strip=(u,y,v,W,H,D,dye,mat)=>B(u,y,v,W,H,D,dye,mat);
      const glass=(u,y,v,r=.047)=>{
         m.disc(...p(u,y+.054,v),r,.105,sky,softGlass,16);
         m.disc(...p(u,y+.032,v),r*.876,.056,rose,plain,16);
         m.hoop(...p(u,y+.108,v),r,.004,gold,brushed,'y',13)
      };
      const place=(u,h,v,turn)=>{
         item('dish',u,h,v,turn,.876);
         glass(u+.236,h,v-.067);
         B(u-.248,h+.013,v,.071,.021,.21,tone,wool)
      };
      const crockery=(U,Y,Z,n)=>{
         for(let i=0;i<n;i++){
            m.disc(...p(U,Y+.016+.021*i,Z),.134,.019,white,plain,16);
            m.hoop(...p(U,Y+.023+.021*i,Z),.131,.004,gold,brushed,'y',18)
         }
      };
      function bar(height){
         B(0,.069,0,w-.29,.135,d-.191,ink);
         B(0,height/2,0,w-.149,height-.146,d-.194,tone);
         B(0,height-.133,0,w-.071,.064,d-.096,white,beam);
         B(0,height-.053,0,w,.106,d,ash,oak);
         for(let i=-9;i<=9;i++)B(i*(w-.276)/18,height*.491,d*.5-.084,.034,height-.316,.035,gold,brushed)
      }
      function lampRail(Y){
         const end=min(w*.386,1.187);
         for(let s of sides){
            const [u,,v]=p(s*end,Y,0);hang(u,v,Y)
         }
         B(0,Y,0,w+.081,.118,.397,wood,oak);B(0,Y-.073,0,w-.083,.049,.113,white,beam);
         for(let j=-2;j<=2;j++){
            const U=j*w*.187,h=.237+.194*abs(j%2);
            R([U,Y-.036,0],[U,Y-h,0],.008);
            m.disc(...p(U,Y-h,0),.082,.091,tone,brushed,14);
            m.bulb(...p(U,Y-h-.094,0),.084,.098,.084,white,beam)
         }
      }
      if(o.kind==='arcSegment'){
         if(o.origin)kit('booth',x,0,o.zz,0);return
      }
      if(o.kind==='high'){kit('barstool',x,.002,z,a);return}
      if(o.kind==='cold'){
         item('pastry',0,0,0,0,min(1,w/2.446));
         const profile=[[-.361,.881],[-.351,1.171],[-.319,1.348],[-.241,1.484],[-.094,1.552],[.261,1.552]];
         for(let j=0;j<profile.length-1;j++){
            const pt=(t,u)=>[t*1.19,profile[u][1],-profile[u][0]];
            F(pt(-1,j),pt(1,j),pt(1,j+1),pt(-1,j+1),sky,softGlass)
         }
         for(let i=0;i<3;i++)B(0,.857+.229*i,.362-.038*i,2.344,.024,.012,white,beam);
         heading(...p(0,.483,.406),1.412,'今日烘焙','PÂTISSERIE    /    '+r.floor+'F',a);
         crockery(-.761,1.581,0,4);item('pot',.706,1.581,.013,0,.777);
         lampRail(min(2.743,H-.206));return
      }
      if(o.kind==='marble'){
         kit('table',x,0,z,a,w/1.304,1,w/1.304);
         place(.323,.792,.133,PI/2);place(-.318,.792,-.139,-PI/2);
         item('pot',0,.793,.046,-.351,.689);
         m.disc(x,.01,z,1.393,.014,style===3?0x996444:0x657d7b,wool,44);
         m.hoop(x,.022,z,1.341,.012,gold,brushed,'y',44);shade(o);return
      }
      if(o.kind==='feast'){
         for(let s of sides){
            B(s*.96,.387,0,.148,.752,.832,wood,oak);
            B(s*.96,.061,0,.276,.09,.953,gold,brushed);
            B(0,.422,s*.321,w*.737,.099,.098,ash)
         }
         B(0,.767,0,w,.121,d,wood);B(0,.837,0,w-.076,.021,d-.048,white,travertine);
         for(let s of sides)for(let j of [-1,1])place(j*w*.291,.851,.252*s,s===1?0:PI);
         B(0,.861,0,.591,.017,d+.032,c,wool);
         item('pot',-.025,.874,.21,0,.764);crockery(.039,.872,-.169,3);
         lampRail(min(2.817,H-.237));return
      }
      if(o.kind==='pantry'){
         bar(.937);
         B(0,1.68,-d*.41,w,1.481,.08,tone);
         for(let j=0;j<3;j++){
            const y=.933+.476*j;
            B(0,y,0,w,.046,d,ash);B(0,y+.422,.146,w-.114,.021,.065,white,beam);
            for(let k=-2;k<=2;k++){
               const U=k*w*.177;
               if((k+j+style)%3===0)crockery(U,y+.028,0,4);
               else if(j===2){
                  for(let t of sides){
                     const u=U+t*.079;
                     m.disc(...p(u,y+.127,0),.059,.194,k%2?c:rose,plain,11);
                     m.disc(...p(u,y+.265,0),.026,.107,wood,oak,11);
                     m.disc(...p(u,y+.323,0),.033,.028,gold,brushed,10)
                  }
               }else{
                  m.disc(...p(U,y+.136,.01),.13,.211,k%2?white:sky,plain,13);
                  m.disc(...p(U,y+.259,.01),.133,.031,wood,oak,13)
               }
            }
         }
         for(let s of sides)B(s*(w*.5-.063),1.676,.014,.064,1.48,d,wood);
         B(0,2.386,0,w+.041,.121,d,gold,brushed);return
      }
      if(o.kind==='museum'){
         bar(.794);
         for(let s of sides){
            B(.491*s,.898,0,.055,.212,.419,wood);
            const pt=(u,h)=>[u*1.054,.942+.182*h+.145*u*u,.186*s*(1-.929*u*u)*(.56+.44*h)];
            for(let j=-12;j<12;j++){
               const a=j/12,b=(j+1)/12;
               F(pt(a,0),pt(a,1),pt(b,1),pt(b,0),j%4?wood:ash,oak);
               R(pt(a,1),pt(b,1),.017,gold)
            }
         }
         for(const u of [-.314,.357]){
            const h=u<0?2.077:1.898;
            R([u,1.023,0],[u,h,0],.016,wood,oak);
            const pt=(a,t)=>[u+.614*a,1.227+(h-1.238)*t*(1-a*.979),.174*sin(PI*a)];
            for(let j=0;j<17;j++){
               const L=j/17,U=(j+1)/17;
               F(pt(L,0),pt(U,0),pt(U,1),pt(L,1),j===4?gold:u<0?tone:flax,wool)
            }
         }
         heading(...p(0,.478,d*.5-.042),1.468,'江海航迹','VESSEL   STUDY',a);lampRail(2.963);return
      }
      if(o.kind==='herb'){
         bar(.82);
         for(let i=-2;i<=2;i++){
            const u=i*.441,h=.691+.186*cos(i+style);
            B(u,.868,0,.344,.082,.433,wood);
            R([u,.881,0],[u,1.107+h*.398,0],.019,wood,oak);
            for(let j=0;j<7;j++){
               const t=j*2.37,V=1.001+h*.415+.121*cos(j);
               m.bulb(...p(u+.097*sin(t),V,.111*cos(t)),.105,.158,.112,[0x3b6943,0x7c994e,0x52835b][j%3],plain)
            }
            m.disc(...p(u,1.252,0),.207,.777,sky,softGlass,26);
            m.hoop(...p(u,1.641,0),.206,.014,gold,brushed,'y',24)
         }
         heading(...p(0,.523,d*.5-.042),1.431,'山茶与香草','BOTANICAL    TABLE',a);lampRail(2.981);return
      }
      bar(1.054);
      const count=w>3?3:2;
      if(o.kind==='bar'){
         item('espresso',0,1.055,-.014,0,.959);
         for(let s of sides){
            const u=w*.326*s;
            crockery(u,1.054,.171,4);
            item('pot',u,1.054,-.161,0,.762)
         }
         heading(...p(0,.522,d*.5-.02),1.67,'云上咖啡','ESPRESSO    /    '+r.floor+' F',a)
      }else{
         for(let i=0;i<count;i++){
            const u=(i-(count-1)/2)*(w-.24)/count;
            if(o.kind==='panorama')item('book',u,1.056,-.011,0,1.352);
            else place(u,1.057,.012,0);
            if(i!==1&&w>3)item('lamp',u-.347,1.055,-.199,0,.811)
         }
      }
      lampRail(min(2.857,H-.162))
   }
   if(r.terrace)kit('telescope',1.044,.016,r.t.rz+1.574,PI);
   function identity(o){
      const {B,p,R,F}=local(o),w=o.w,id=r.sector,kind=['civic','archive','tax','budget'].includes(id)?0:id==='library'?1:['plan','home','material'].includes(id)?2:id==='forest'||id==='monitor'?3:id==='energy'||id==='water'?4:id==='marine'?5:6;
      const X=w*.5-.087,high=min(2.271,H-.552),side=o.side||1;
      if(['desk','folio','lab','dining'].includes(o.kind)){
         // Full depth service window. All supports stand inside the footprint.
         for(let s of sides){
            const u=s*X,v=-.239;
            B(u,1.541,v,.068,1.139,.19,kind%2?wood:ash);
            R([u,2.068,v],[u,high+.099,v],.035);
            B(u,1.075,v,.099,.115,.223,gold,brushed);
            B(u,2.063,v,.103,.089,.23,gold,brushed)
         }
         if(kind===0||kind===1||kind===3){
            const q=(t,b)=>[X*t,high-.387+.382*Math.sqrt(max(0,1-t*t))+b,-.229];
            for(let i=0;i<24;i++){
               const a=i/12-1,b=a+1/12;
               R(q(a,0),q(b,0),.047,wood,oak);R(q(a,-.05),q(b,-.05),.012,white,beam);
               if(i%2===0&&abs(a)>.342)R(q(a,0),[X*a,high+.081,-.229],.009)
            }
         }else{
            for(let j=-5;j<=5;j++)B(j*w*.077,high-.059+.079*cos(j),-.198,.07,.069,.639,ash);
            B(0,high,-.239,w,.094,.116,tone);
            B(0,high-.082,-.242,w-.049,.039,.086,white,beam)
         }
         if(o.kind==='desk'){
            // Visitor tray, application sheets, brass number wheel and the
            // edge of a clear acoustic screen beside the writing surface.
            B(.321,1.003,.196,.427,.082,.307,wood);
            for(let j=0;j<4;j++)B(.316,1.053+.012*j,.194,.397,.009,.292,j%2?white:flax,wool);
            for(let j=0;j<5;j++)B(.339,1.099,.132+j*.023,.232-.017*j,.006,.006,ink,plain);
            if(X>.914){
               const x=.712;
               B(x,1.485,.087,.354,.963,.026,sky,shadedGlass);
               B(x,1.961,.084,.363,.034,.056,gold,brushed)
            }
            for(let angle of sides)R([X*angle,1.801,-.128],[X*angle,1.866,.086],.019);
            B(-X,1.797,.101,.196,.231,.036,ink,brushed);
            m.pole(p(-X,1.797,.126),p(-X,1.797,.153),.081,gold,brushed,16)
         }else if(o.kind==='folio'){
            if(w>1.924)for(let j=0;j<3;j++)B(.784,1.002+.088*j,.07,.301,.077,.388,colors[(seed+j)%8],wool)
         }
      }
   }
   function roomMark(o){
      const {B,p,R}=local(o),back=Math.cos(o.a)<0?-1:1,w=min(2.034,o.w-.283);
      if(w<.825)return;
      const library=r.sector==='library'||r.sector==='archive';
      const u=back*(o.d/2+.087),angle=o.a+(back<0?PI:0);
      B(0,1.566,u,w+.089,w*.581+.092,.059,ash);
      const draw=(q,W,L)=>{
         q.fillStyle=['#183d4f','#305241','#7e4a39','#674634'][r.host.variant%4];q.fillRect(0,0,W,L);
         q.fillStyle='#ffdda0';q.strokeStyle='#efcd91';q.lineWidth=4;
         const x=W*.163,y=L*.37,R=W*.108;
         q.beginPath();q.arc(x,y,R,0,TAU);q.stroke();
         for(let i=0;i<9;i++){
            const u=i/8*TAU,dx=x+R*.684*cos(u),dy=y+R*.684*sin(u);
            q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(dx,y,dx,dy);q.stroke()
         }
         q.font='bold '+(W*.063)+'px "PingFang SC",sans-serif';q.fillText(r.name,W*.32,L*.328,W*.622);
         q.fillStyle='#f9f5d9';q.font=W*.044+'px sans-serif';q.fillText(r.unit+'  ·  '+r.task,W*.321,L*.505,W*.615);
         q.fillRect(W*.061,L*.66,W*.876,3);q.font=W*.042+'px sans-serif';
         q.fillText(library?'阅览　／　咨询　／　归架':r.t.key+' 座   '+r.floor+' F       '+TwinDesk104.actions[r.sector],W*.063,L*.868,W*.857)
      };
      paper(...p(0,1.566,u+back*.036),w,w*.581,'科室铭牌',draw,angle);
      for(let s of sides)R([s*w*.386,2.248,u],[s*w*.386,2.32,u+.064*back],.014)
   }
   function presentation(o){
      const {B,p}=local(o),w=o.w;
      for(let s of sides)B(s*.387*w,1.041,0,.053,2.081,.092,wood);
      B(0,1.41,0,w,1.277,.069,ink);
      B(0,.656,0,w,.076,.107,tone);
      B(0,2.084,0,w+.041,.064,.106,gold,brushed);
      const point=p(0,1.406,.043);
      paper(...point,w-.083,1.204,'分组会商',(q,w,h)=>{
         q.fillStyle='#1f4444';q.fillRect(0,0,w,h);
         q.fillStyle='#fee0a9';q.font='600 '+w*.063+'px "PingFang SC",sans-serif';
         q.fillText(r.unit+'　'+r.task,w*.063,h*.173,w*.84);
         for(let i=0;i<7;i++){
            const b=w*(.093+.121*i),H=h*(.188+.381*R8.hash(i,seed));
            q.fillStyle=i===3?'#cd8250':'#7bb2a0';q.fillRect(b,.839*h-H,w*.057,H);
            q.fillStyle='#f6e8ce';q.font='bold '+w*.034+'px Georgia';q.fillText('0'+(i+1),b,.937*h)
         }
         q.strokeStyle='#f6dcaf';q.lineWidth=w*.006;q.beginPath();
         for(let i=0;i<7;i++)q.lineTo(w*(.12+.121*i),h*(.463+.121*sin(seed+i*.947)));
         q.stroke()
      },o.a)
   }
   function workbench(o){
      const {x,z,a,w,d}=o,{B,p,R}=local(o);
      for(let s of sides){
         B(s*w*.341,.401,0,.119,.761,d*.827,wood);
         B(s*w*.341,.116,0,.13,.065,d*.856,gold,brushed)
      }
      B(0,.771,0,w,.098,d,ash);B(0,.826,0,w-.056,.013,d-.043,tone,wool);
      if(o.kind==='conference'){
         for(let j of [-1,0,1]){
            const U=j*.66;
            B(U,.851,j?-.137:.207,.321,.032,.247,white,plain);
            for(let i=0;i<5;i++)B(U,.87,(j?-.137:.207)+.031*(i-2),.221-.011*i,.003,.009,ink,plain);
            if(j)m.pipe([p(U,.838,.11),p(U,1.018,.137),p(U,1.106,-.012),p(U,1.08,-.11)],.011,ink,brushed,7,12)
         }
         B(0,.887,-.195,.465,.104,.21,ink,brushed);
         for(let i=-2;i<=2;i++)B(i*.059,.908,-.081,.023,.009,.01,white,beam);
      }else if(o.kind==='reading'){
         for(let s of sides){
            kit('book',...p(s*w*.232,.834,.051),a+(o.style===7&&s<0?PI:0),1.076);
            R([s*w*.308,.842,-.219],[s*w*.171,.843,-.235],.011,gold)
         }
         kit('lamp',...p(-.066,.834,-.146),a,.914)
      }else{
         if(o.style===2)kit('terminal',...p(-w*.239,.837,0),a,.866);
         else kit('scope',...p(-w*.272,.836,-.014),a,.719);
         const finish=['forest','monitor','water'].includes(r.sector);
         for(let j=-2;j<=2;j++){
            const U=w*.232+j*.142,h=.212+.071*cos(j);
            if(finish){
               m.disc(...p(U,.875,0),.058,.083,wood,oak,14);
               m.disc(...p(U,.919+h*.5,0),.058,h,sky,shadedGlass,11);
               m.disc(...p(U,.939+h,0),.055,.038,gold,brushed,11);
               R([U,.919,0],[U+.016,.899+h,0],.021,colors[(r.seed+j+8)%8],plain)
            }else{
               B(U,.945,0,.107,.214,.373,colors[(j+seed)%8],j%2?oak:wool);
               B(U,.934,.191,.071,.039,.011,white,plain)
            }
         }
      }
   }
   // Two-sided joinery along the South reading line. The low-height
   // cabinets leave a view over their worktops, while the deeper bays
   // carry a lightbox and a full set of material samples.
   function studyCase(o){
      const {B,p,R,F}=local(o),{w,d,h,a,use}=o,guide=o.kind==='forum',seed=r.seed,arm=(w-.123)/2;
      const stone=guide||['sample','tea','tray','bread'].includes(use),z=-d*.5+.05;
      const surface=(key,u,v,scale,turn=0)=>kit(key,...p(u,.864,v),a+turn,scale);
      const near=(u,y,v,rad,height,col,mat=plain,n=12)=>m.disc(...p(u,y,v),rad,height,col,mat,n);
      const pages=(u,y,v,uW,vD,i)=>{
         B(u,y+.023,v,uW,.046,vD,colors[(seed+i)%8],wool);
         B(u,y+.063,v,uW-.014,.035,vD-.026,white,plain);
         B(u-.016,y+.083,v,.012,.008,vD-.03,rose,wool)
      };
      const feet=guide?use!=='gift'&&use!=='sample'&&r.n===0:use==='stack'||use==='brief';
      if(feet){
         B(0,.061,0,w-.21,.122,d-.184,ink);
         B(0,.469,0,w-.11,.703,d-.087,c);
         const sections=guide?3:Math.max(2,Math.floor(w/.528));
         for(let i=0;i<sections;i++){
            const step=(w-.136)/sections,u=(i+.5-sections/2)*step;
            if(guide){
               for(let j=-3;j<=3;j++)B(u+j*step*.135,.468,d*.5-.041,.041,.611,.034,ash);
            }else for(let j=0;j<2;j++){
               B(u,.293+j*.328,d*.5-.038,step-.015,.315,.034,j?ash:wood);
               B(u,.344+j*.328,d*.5-.01,.146,.018,.021,gold,brushed)
            }
         }
      }else{
         for(let s of sides){
            const u=s*(w*.5-.147);
            for(let j of sides)R([u,.043,j*d*.375],[u*.864,.79,j*d*.279],.036,wood,oak);
            R([u,.073,-d*.369],[u,.073,d*.369],.027);
            R([u*.972,.211,-d*.306],[u*.972,.211,d*.306],.036,wood,oak)
         }
         B(0,.229,-.053,w-.254,.055,d-.148,ash);
         for(let j=0;j<3;j++)pages((j-1)*w*.198,.256,-.071,.314,.299,j)
      }
      B(0,.775,0,w-.057,.072,d-.064,gold,brushed);B(0,.826,0,w,.076,d,stone?white:ash,stone?travertine:oak);
      for(let s of sides){
         B(s*arm,(h+.806)*.5,z,.087,h-.811,.074,wood);
         R([s*arm,h-.068,z],[s*arm,h-.068,.108],.021)
      }
      B(0,h-.041,(z+.126)*.5,w,.08,.172-z,ash);
      B(0,h-.096,.066,w-.114,.021,.072,white,beam);
      const large=h>1.54;
      if(guide){
         const frame=r.wing?r.t.i===4?2:1:r.n===0?r.t.i===1?3:0:r.n===r.t.open[1]?1:2;
         if(frame===0||frame===3){
            for(let j=0;j<20;j++){
               const arch=i=>[-arm*cos(i*PI/20),h-.071+sin(i*PI/20)*(frame===3?.52:.341),z+.045];
               const b=arch(j),v=arch(j+1);
               R(b,v,.051,wood,oak);
               R([b[0],b[1]+.057,b[2]],[v[0],v[1]+.057,v[2]],.012,white,beam);
               if(j>0&&j%2===0)R([b[0],h-.042,b[2]],b,.014)
            }
         }else if(frame===1){
            for(let s of sides){
               for(let j=0;j<5;j++){
                  const u=w*.353+s*.013*j,v=z+.103*j;
                  B(s*u,h+.054,v,.061,.108,.091,j%2?ash:gold);
                  B(s*arm,1.478,v,.034,1.277-.087*j,.052,j%2?ash:gold)
               }
            }
         }else{
            for(let j=-6;j<=6;j++){
               const u=j*w*.073,y=h+.099+.064*cos(j*.734);
               B(u,y,.008,w*.063,.074,.842,j%2?ash:tone,oak,.129);
               if(j%2===0)R([u,h-.023,z+.11],[u,y,z+.11],.017)
            }
         }
         B(0,1.613,z,w-.114,1.382,.061,tone);
         for(let j=0;j<3;j++){
            const u=(j-1)*w*.287;
            B(u,1.64,z+.038,w*.259,1.141,.027,j===1?ash:flax,wool);
            B(u,2.219,z+.069,.096,.068,.024,gold,brushed)
         }
         // The physical three-leaf directory uses the same floor objects as
         // the lift. A visitor can compare the public floor, a working floor
         // and the actual menu at the crown.
         const levels=r.t.office.levels;
         const pages=[r,levels.find(p=>p.n&&!p.open&&!p.top)||r,levels.at(-1)];
         const width=w*.878;
         paper(...p(0,1.76,z+.061),width,.85,'楼层索引',(g,W,D)=>{
            const step=W/3;
            pages.forEach((v,j)=>{
               const x=step*j;
               g.fillStyle=['#215458','#8d432b','#214362'][j];g.fillRect(x+step*.041,0,step*.918,D);
               g.fillStyle='#ffda91';g.font='bold '+step*.193+'px sans-serif';
               g.fillText(v.floor+'F',x+.126*step,D*.218,step*.533);
               g.fillRect(x+.119*step,D*.309,step*.756,D*.013);
               g.fillStyle='#fffae7';g.font='bold '+min(D*.145,step*.145)+'px sans-serif';
               g.fillText(j===2?'观景餐厅':v.unit,x+.112*step,D*.541,step*.774);
               g.font=min(D*.114,step*.112)+'px sans-serif';
               const text=j===0?guide1042[use]:j===1?v.task:v.restaurant.goods.map(g=>civicSpec.items[g.key].name).join(' ');
               g.fillText(text,x+.112*step,D*.738,step*.775);
               g.fillStyle='#dfbd78';g.fillRect(x+.113*step,D*.877,step*(.231+.174*j),D*.027)
            })
         },a,0,896);
         const lintel=min(frame===3?3.284:frame===1?2.803:3.164,H-.39),cap=min(2.277,w+.036);
         B(0,lintel,.018,cap,.414,.116,ink);
         heading(...p(0,lintel,.084),min(1.588,w-.04),guide1042[use],r.name+'　/　'+r.floor+'F',a);
         for(let s of sides){let [x,,v]=p(s*w*.357,0,.009);hang(x,v,lintel+.199)}
         Finish10.round(m,o.x,.008,o.z,d+1.041,w+.584,.012,.288,tone,wool,5)
      }else if(large){
         B(0,(h+.772)*.5,z,w-.079,h-1.03,.049,ink);
         const line=(h+.839)*.5;
         B(0,line,z+.107,w-.062,.042,.272,ash);
         for(let j=0;j<(tier?2:1);j++){
            const start=j?line+.021:.864,n=use==='stack'?Math.floor(w*10):Math.floor(w*4.53);
            for(let i=0;i<n;i++){
               const step=(w-.249)/n,u=step*(i-(n-1)*.5);
               const shape=R8.hash(seed+i,j),height=(line-.957)*(.687+.287*shape);
               const paper=use==='stack'||use==='brief';
               if(i%5===3&&!paper)continue;
               const mat=colors[(i+j+seed)%8];
               if(paper){
                  B(u,start+height*.5,z+.114,step-.01,height,.184,mat,wool);
                  if(tier)spine(p(u,start+height*.5,z+.209),step-.014,height*.932,(seed+i+j)%24,a)
               }else if(use==='sample'){
                  const h=height*.89;
                  near(u,start+h*.42,z+.124,step*.296,h*.84,i%2?sky:rose,plain,8);
                  near(u,start+h*.913,z+.124,step*.212,h*.149,wood,oak,8)
               }else{
                  B(u,start+height*.5,z+.114,step-.014,height,.139,i%2?ash:c);
                  B(u,start+height*.53,z+.199,step*.64,.043,.018,gold,brushed)
               }
            }
         }
      }else B(0,.923,z,w-.119,.118,.069,tone);
      const v=guide?.132:.141;
      if(use==='plan'||use==='tide'){
         const span=min(1.251,w*.589),levels=use==='plan'?5:3;
         B(0,.888,v,span,.047,.322,wood);
         for(let i=0;i<levels;i++){
            const step=span/levels,u=(i-(levels-1)/2)*step;
            if(use==='tide'){
               R([u,.916,v],[u,1.299,v],.01);
               F([u,.971,v],[u,1.283,v],[u+step*.414,1.021,v],[u+step*.425,.962,v],white,wool);
               for(let s of sides)R([u,.941,v],[u+s*step*.41,.962,v],.031,sky)
            }else{
               const count=2+(seed+i*3)%5;
               B(u,.912+count*.026,v,step*.791,count*.052,.167,sky,brushed);
               for(let j=0;j<=count;j++)B(u,.914+.052*j,v,step*.916,.012,.196,white,plain)
            }
         }
      }else if(use==='tea'||use==='tray'||use==='bread'){
         for(let s of sides){
            const u=s*w*.193;
            if(use==='bread'){
               B(u,.892,v,.624,.056,.409,ash);B(u,.921,v,.581,.008,.378,white,wool);
               for(let j=-1;j<=1;j++){
                  const x=u+j*.177;
                  const loaf=(l,q)=>{
                     const t=l*PI/6,along=q/6-1,b=.082*Math.sqrt(1-.962*along**4);
                     return [x+b*cos(t)*.963,.969+b*sin(t)*.548,v+.153*along]
                  };
                  for(let l=0;l<12;l++)for(let q=0;q<12;q++)
                     F(loaf(l,q),loaf(l+1,q),loaf(l+1,q+1),loaf(l,q+1),l<6?0xcc8748:0x985023,plain);
                  for(let t=-1;t<=1;t++){
                     const cut=i=>[x+.056*i,1.015-.012*i*i-.001*abs(t),v+t*.064+.018*i];
                     for(let k=-2;k<2;k++)R(cut(k/2),cut((k+1)/2),.006,flax,plain)
                  }
               }
            }
            else if(s<0)surface('dish',u,v,.683);
            else for(let j=-1;j<=1;j++){
               const x=u+j*.17;
               near(x,.912,v,.068,.097,white);near(x,.964,v,.057,.007,wood);
               m.hoop(...p(x,.966,v),.064,.004,gold,brushed,'y',13)
            }
         }
      }else if(use==='survey'||use==='sample'||use==='forest'||use==='gift'){
         if(use==='forest')surface('pot',-.184*w,v,.687);
         else if(use==='survey')surface('scope',-.19*w,v,.65);
         else if(guide)surface('book',-.19*w,v,.841);
         for(let j=0;j<4;j++){
            const x=w*.181+(j-1.5)*.127,h=.107+.112*R8.hash(seed,j);
            near(x,.864+h/2,v,.055,h,[sky,tone,rose,ash][j]);near(x,.864+h+.034,v,.034,.068,white);near(x,.864+h+.078,v,.039,.023,gold,brushed)
         }
      }else{
         if(use==='studio'){
            const ring=u=>[-.345+.187*cos(u),1.134+.187*sin(u),v];
            for(let j=0;j<24;j++)R(ring(j*PI/12),ring((j+1)*PI/12),.022,ink,brushed);
            near(-.345,.892,v,.158,.056,ink);
            R([-.345,.92,v],[-.345,1.11,v],.021);
            near(-.345,1.128,v,.062,.214,gold,brushed)
         }else if(guide||use==='stack')surface('book',-.171*w,v,.72);
         else pages(-.21*w,.864,v,.338,.271,2);
         for(let j=0;j<3;j++)pages(.203*w,.864+.087*j,v,.284,.222,j)
      }
   }
   function salon1042(o){
      const {B,R,p,F}=local(o),{w,h,d,a,use}=o;
      const field=use==='sample'||use==='survey'||use==='forest';
      const deskLoop=use==='stack'||use==='brief'||use==='studio';
      const W=w*.5;
      const cap=(j)=>[-W*cos(j*PI/24),2.069+.64*sin(j*PI/24),-.316];
      const ring=(u,h,v,r)=>{
         const pt=i=>[u+r*cos(i*PI/12),h+r*sin(i*PI/12),v];
         for(let j=0;j<24;j++)R(pt(j),pt(j+1),.022)
      };
      B(0,.789,.048,w,.083,.753,ash);B(0,.738,.048,w-.049,.023,.729,gold,brushed);
      for(let s of sides){
         const u=s*(W-.079);
         B(u,1.036,-.274,.113,2.071,.169,wood);
         B(u,.361,.147,.091,.719,.472,ink);
         R([u,.044,-.306],[u,.054,.327],.041);
         if(field)B(u*.897,1.444,-.236,.053,1.226,.187,white,beam)
      }
      if(deskLoop||use==='tide'){
         for(let j=0;j<24;j++){
            const r=cap(j),q=cap(j+1);
            R(r,q,.063,wood,oak);
            R([r[0],r[1]-.064,-.281],[q[0],q[1]-.064,-.281],.016,white,beam);
            if(j%2===1)R([r[0],2.033,r[2]],r,.013)
         }
         B(0,2.031,-.268,w,.071,.286,ash)
      }else{
         for(let j=-6;j<=6;j++){
            const u=j*.072*w,y=2.51+.155*cos(j*.73);
            B(u,y,-.024,w*.067,.079,.713,j%2?ash:wood,oak,.147);
            R([u,2.037,-.292],[u,y,-.292],.023)
         }
         B(0,2.083,-.26,w,.087,.22,sky,brushed)
      }
      if(use==='stack'){
         B(0,1.441,-.36,w-.117,1.221,.041,tone);
         for(let j=0;j<3;j++){
            const y=.838+.394*j;
            B(0,y,-.248,w-.124,.037,.268,wood);
            const n=Math.floor(w/.108);
            for(let i=0;i<n;i++){
               const step=(w-.257)/n,u=(i-(n-1)*.5)*step;
               const height=.221+R8.hash(i+seed,j)*.121;
               B(u,y+.022+height*.5,-.227,step-.008,height,.184,colors[(i+j+seed)%8],wool);
               spine(p(u,y+.022+height*.5,-.131),step-.013,height*.962,(i+2*j+seed)%24,a)
            }
         }
         for(let s of sides)kit('book',...p(s*.764,.832,.201),a,.994)
      }else if(use==='plan'||use==='tide'){
         B(0,.862,.04,w-.163,.059,.693,sky,brushed);
         if(use==='plan'){
            // The actual lot's surveyed heights control the stepped model.
            for(let j=0;j<3;j++){
               const tower=TwinOffices104.index.get(r.site+'-'+'ABD'[j]);
               if(!tower)continue;
               const u=(j-1)*.764,H=.019*tower.levels.length;
               B(u,.893+H*.5,.061,.324,H,.298,ink);
               for(let k=0;k<tower.levels.length;k+=3)B(u,.896+k*.019,.061,.369,.019,.331,k%2?ash:wood);
               B(u,.906+H,.061,.383,.038,.365,white,beam)
            }
         }else{
            const mast=(u,h)=>{
               R([u,.974,0],[u,h,0],.023);
               for(let j=0;j<14;j++){
                  const f=(t,d)=>[u+.732*d*(1-t),1.004+(h-1.031)*t,-.178*d*sin(PI*t)-.008];
                  F(f(j/14,.034),f(j/14,.993),f((j+1)/14,.993),f((j+1)/14,.034),j%4?white:ash,wool)
               }
               R([u-.286,.961,.001],[u+.791,.944,.001],.061,wood,oak)
            };
            mast(-1.08,1.847);mast(.213,1.678)
         }
      }else if(field){
         for(let j=-2;j<=2;j++){
            const u=j*w*.168,h=1.174+R8.hash(j,seed)*.318;
            const plant=use==='forest';
            m.disc(...p(u,.87,.018),.205,.078,wood,oak,12);
            if(plant){
               R([u,.911,.018],[u,h,.018],.032,wood,oak);
               for(let b=0;b<6;b++){
                  const rad=b*PI/3,y=h-.152+.071*(b%3);
                  const v=[u+.14*cos(rad),y+.108,.014+.139*sin(rad)];
                  R([u,y,.018],v,.011,wood,oak);m.bulb(...p(...v),.099,.127,.094,b%2?0x446744:0x859b57,plain)
               }
            }else if(use==='survey'){
               m.disc(...p(u,1.131,.019),.089,.434,ink,brushed,13);
               ring(u,1.479,.019,.151);
               R([u,1.479,.019],[u+.114*sin(seed+j),1.479+.114*cos(seed+j),.019],.014,rose,plain)
            }else{
               m.disc(...p(u,(h+.91)*.5,.02),.117,h-.909,sky,softGlass,17);
               m.disc(...p(u,h+.021,.02),.124,.043,gold,brushed,17);
               m.disc(...p(u,1.031,.02),.093,.241,j%2?rose:c,plain,13);
               B(u,1.102,.148,.124,.063,.013,white,plain)
            }
         }
      }else{
         for(let s of sides){
            if(use==='studio'){
               kit('terminal',...p(s*.762,.833,-.034),a,.84);
               B(s*.766,.847,.272,.442,.031,.183,ink)
            }else{
               kit('lamp',...p(s*1.237,.832,-.113),a,.811);
               B(s*.768,.854,.123,.527,.043,.354,tone);
               B(s*.768,.881,.123,.408,.011,.308,white,plain);
               for(let j=0;j<6;j++)B(s*.767,.889,.043+j*.028,.286-.031*j,.006,.007,ink,plain)
            }
         }
      }
      if(use!=='stack'){
         const w=min(1.926,o.w-.425);
         B(0,1.829,-.196,w+.087,.501,.071,tone);
         heading(...p(0,1.832,-.151),w,r.unit,r.task+'　·　'+r.name,a)
      }
      const x=o.x-Math.sign(o.x)*.57;
      Finish10.round(m,x,.013,o.z,2.197,w+.612,.013,.463,seed%2?0xaa8970:0x80a499,wool,6)
   }
   function intake(o){
      const {B,p,R}=local(o),{use,w,a}=o;
      const file=['library','archive','tax','civic','budget'].includes(use),slide=use==='media'||use==='tools';
      const size=w/2;
      const surface=.786;
      for(let side of sides){
         const x=(size-.092)*side;
         if(slide)B(x,.41,0,.063,.779,.473,tone);
         else for(let s of sides){
            R([x,.024,s*.233],[x*.869,.724,s*.184],.029,wood,oak);
            R([x,.046,s*.231],[x,.066,0],.014)
         }
      }
      B(0,.196,0,w-.143,.057,.405,wood);
      B(0,.707,0,w-.096,.094,.446,tone);
      B(0,.753,0,w,.066,.527,file?ash:white,file?oak:travertine);
      B(0,.671,.222,w-.14,.019,.018,gold,brushed);
      const count=Math.floor(w/.472);
      for(let i=0;i<count;i++){
         const x=(i-(count-1)*.5)*.427;
         if(!file&&i%3===1)continue;
         const h=.133+R8.hash(i,seed)*.129;
         B(x,.226+h*.5,0,.346,h,.363,file?flax:c,wool);
         B(x,.226+h,.001,.37,.024,.381,file?wood:ash);
         B(x,.218+.5*h,.192,.106,.047,.018,ink,brushed);
         B(x,.218+.5*h,.202,.083,.026,.006,white,plain)
      }
      if(file){
         const x=-.228*w;
         B(x,surface+.009,.017,.436,.018,.322,tone,wool);
         for(let i=0;i<5;i++){
            const u=x+(i-2)*.066;
            B(u,.934,-.019,.054,.251+.045*cos(i*1.43),.177,colors[(seed+i)%8],wool);
            B(u,.893,.074,.039,.054,.008,white,plain)
         }
         if(use==='library'||use==='archive')kit('book',...p(w*.21,surface,.044),a,.757);
         else{
            for(let i=0;i<2;i++){
               B(w*.199,.852+.107*i,.005,.434,.029,.309,wood);
               B(w*.199,.879+.107*i,.014,.38,.026,.266,white,plain)
            }
            for(let i of sides)B(w*.199+i*.199,.897,-.121,.032,.224,.038,gold,brushed)
         }
      }else if(['home','plan','material'].includes(use)){
         for(let i=-2;i<=2;i++){
            const x=(.113*i-.164*w);
            R([x,.844,-.107],[x,.844,.199],.052,i%2?white:flax,wool);
            R([x,.844,.063],[x,.844,.089],.056,rose,wool)
         }
         for(let i=0;i<6;i++)B(w*.256,surface+.021+i*.042,.007,.36,.039,.321,[ash,wood,rose,ink,flax,white][i],i%2?oak:wool)
      }else if(slide){
         const x=-w*.187;
         B(x,.858,.019,.491,.139,.387,ink,brushed);
         B(x,.947,.017,.461,.038,.322,sky,brushed);
         B(x,.963,.01,.387,.016,.253,white,plain);
         B(w*.214,.798,.023,.436,.022,.332,flax,wool);
         for(let j=0;j<5;j++)for(let q=0;q<2;q++){
            const u=w*.214+(j-2)*.071,v=(q-.5)*.149;
            m.disc(...p(u,.842,v),.024,.072,q===1?gold:ink,brushed,9);
            m.disc(...p(u,.898,v),.026,.041,j%2?rose:sky,plain,9)
         }
      }else{
         const x=-w*.212;
         for(let j=0;j<2;j++){
            const h=.831+j*.113;
            B(x,h,.013,.508,.044,.288,ash);
            for(let i=-2;i<=2;i++){
               const u=x+i*.088;
               m.disc(...p(u,h+.023,.011),.028,.193,i%2?sky:rose,plain,10);
               if(j===1)m.disc(...p(u,1.051,.011),.029,.028,gold,brushed,9)
            }
         }
         for(let side of sides)B(x+side*.249,.904,0,.031,.236,.272,wood);
         for(let i=0;i<5;i++){
            const x=(.215*w)+(i-2)*.057;
            B(x,.913,-.019,.053,.248+.033*cos(i),.18,i%2?flax:ink,wool)
         }
      }
   }
   // Joinery above the counter follows function and local span. Four
   // hangers land in the same perimeter frame, including below the crown.
   function canopy1042(o,Y){
      const {x,z}=o;
      const style=(n+2*r.t.i+r.host.variant+(o.kind==='desk'?0:2))%5;
      const W=1.224,D=1.037;
      for(let s of sides){
         m.panel(x+s*1.176,Y+.046,z,.077,.093,2*D,wood,oak);
         m.panel(x,Y+.046,z+s*.962,2*W,.093,.076,wood,oak)
      }
      if(style===0){
         for(let j=-7;j<=7;j++){
            const X=x+j*.196;
            m.panel(X,Y+.061,z,.104,.128,2.888-.681*sin(j*.722+seed),j%2?wood:ash,oak);
            if(j%3===0)m.panel(X,Y-.028,z,.039,.043,2.561-.643*sin(j*.722+seed),white,beam)
         }
      }else if(style===1){
         for(let j=-3;j<=3;j++){
            const d=j*.286;
            const q=(i,b)=>[x+1.219*i,Y-(1-i*i)*(.198+.045*cos(j*1.35)),z+d+b];
            for(let i=-8;i<8;i++){
               const u=i/8,v=u+.125;
               m.face(q(u,-.123),q(u,.123),q(v,.123),q(v,-.123),j%2?ash:c,wool);
               m.pole(q(u,.121),q(v,.121),.016,j%2?gold:white,j%2?brushed:beam,5)
            }
         }
      }else if(style===2){
         for(let i of [-1,1])m.panel(x,Y,z+i*.474,2.442,.042,.054,gold,brushed);
         for(let j=0;j<4;j++){
            const h=Y-.039-j*.052,rad=1.04-j*.199;
            m.hoop(x,h,z,rad,.038,j%2?ash:white,j%2?oak:beam,'y',24);
            if(j>0)for(let s of sides)m.pole([x+rad*s,h,z],[x+(rad+.198)*s,h+.051,z],.017,gold,brushed,5)
         }
         m.disc(x,Y-.097,z,.437,.046,white,beam,24)
      }else if(style===3){
         for(let j=-4;j<=4;j++){
            const y=Y-.073-.039*cos(j*.821);
            m.panel(x,y,z+j*.224,2.534,.208,.123,j%2?ash:tone,wool,0,[.432,0,0]);
            if(j%2===0)m.panel(x,y-.116,z+j*.224-.046,2.322,.021,.078,white,beam)
         }
      }else{
         for(let j=0;j<5;j++){
            const q=(u,i)=>[x+(u-.5)*2.349,Y-.024-i*.114+sin(u*PI*2+j*.43)*.076,z+(j-2)*.427+.137*i];
            for(let k=0;k<14;k++){
               const u=k/14,v=(k+1)/14;
               m.face(q(u,-1),q(u,1),q(v,1),q(v,-1),j%2?flax:c,wool);
               m.pole(q(u,1),q(v,1),.016,white,beam,5)
            }
         }
      }
   }
   function table(o){
      const {x,z,a,w,d}=o,{B,p,R}=local(o);
      if(o.kind==='desk'){
         kit('desk',x,0,z,0,w/2.287,1,.948);
         kit('terminal',x-.334,.957,z-.118,0,.944);
         const ty=1.292;
         let last='';
         const refresh=paper(x-.334,ty,z-.065,.554,.306,'业务终端',()=>{},0,0,384);
         view.panel=(step,choice,msg)=>{
            const key=step+'/'+choice+'/'+msg;if(last===key)return;last=key;
            refresh((g,w,h)=>{
               const job=TwinDesk104.sheetFor(r,min(2,step));
               g.fillStyle='#0e3840';g.fillRect(0,0,w,h);g.fillStyle='#bdd8bc';
               g.font='bold '+(w*.055)+'px sans-serif';g.fillText(r.unit+'　'+r.task,w*.057,h*.141,w*.91);
               g.font=(w*.039)+'px sans-serif';
               g.fillText(step===3?'本次办理完成':job.text,w*.053,h*.274,w*.894);
               for(let i=0;i<3;i++){
                  g.fillStyle=i===choice?'#f3dfa5':'#255b64';g.fillRect(w*.049,h*(.336+i*.21),w*.91,h*.178);
                  g.fillStyle=i===choice?'#183b3a':'#f4f0ce';g.font='bold '+(w*.053)+'px sans-serif';
                  g.fillText(step===3?'✓  已核验 '+(i+1):job.values[i],w*.111,h*(.466+i*.21),w*.787)
               }
            })
         };view.panel(0,0,'');
         if(tier&&w>1.87)kit('lamp',x+.802,.957,z+.081,PI,.764);
         heading(x,.519,z+.365,w*.572,r.name,r.floor+'F    '+r.unit);
         const height=min(H-.454,2.467);
         for(let s of sides)hang(x+s*w*.371,z+.052,height);
         m.panel(x,height,z+.044,w+.056,.413,.119,ink,oak);
         heading(x,height,z+.112,w*.798,r.floor+'F　'+r.unit,r.task+'　·　'+TwinDesk104.actions[r.sector])
      }else if(o.kind==='circle'){
         const h=o.h>.8?.791:.482;
         kit('table',x,0,z,0,w/1.304,h/.791,w/1.304);
         if(w>1.22)kit('pot',x-.077,h,z,0,.79);
         if(r.restaurant&&w>1.04)for(let s of sides){
            m.disc(x+s*.366,h+.013,z-.081,.147,.022,white,plain,20);
            m.hoop(x+s*.366,h+.026,z-.081,.131,.005,gold,brushed,'y',18);
            m.panel(x+s*.366,h+.044,z-.081,.093,.024,.156,tone,wool,0,[0,.496*s,0]);
            for(let j of sides)m.pole([x+.279*s,h+.023,z-.284+.44*(j+1)*.5],[x+.487*s,h+.023,z-.284+.44*(j+1)*.5],.009,gold,brushed,7)
         }
         for(let s of sides){
            const u=x+(r.restaurant?.214:.299)*s*w,v=z+(r.restaurant?.287:.173)*s;
            m.disc(u,h+.006,v,.104,.012,white,plain,20);
            m.disc(u,h+.056,v,.053,.093,s>0?sky:ash,plain,17);
            m.disc(u,h+.103,v,.045,.005,0x855037,plain,15)
         }
      }else if(o.kind==='bench'){
         B(0,.193,0,w-.119,.316,.694,wood);
         m.panel(x,.433,z,w,.204,.821,c,wool,.074);
         m.panel(x,.699,z-.348,w,.526,.156,ash,wool,.057);
         for(let s of sides){
            if(!o.log1042||s!==Math.sign(x)){
               m.panel(x+s*.303*w,.682,z-.164,.352,.333,.143,s>0?rose:sky,wool,.064,[-.139,0,s*.144]);continue
            }
            // A cantilever reading arm ends within the old upholstered
            // footprint. Keep both seat-edges, headroom and all chair rays.
            const u=s*(w*.5-.252);
            B(u,.62,.033,.424,.179,.461,wood);
            B(u,.734,.049,.489,.049,.514,ash);
            B(u,.697,.304,.381,.027,.018,gold,brushed);
            if(o.log1042==='forest'||o.log1042==='marine'&&seed%2){
               kit('book',x+u,.76,z+.063,-s*.164,.801)
            }else{
               B(u,.772,.063,.357,.022,.322,tone,wool);
               for(let j of sides){
                  const U=u+j*.071;
                  R([U,.846,-.079],[U,.825,.157],.052,ink,brushed);
                  R([U,.846,-.088],[U,.842,-.028],.057,gold,brushed);
                  R([U,.826,.157],[U,.826,.171],.044,sky,brushed)
               }
               B(u,.847,.029,.104,.033,.097,ink)
            }
         }
      }else if(o.kind==='reading'||o.kind==='display'||o.kind==='conference'){
         workbench(o);
      }else if(o.kind==='lectern'){
         B(0,.052,0,.661,.1,.557,ink);B(0,.611,0,.517,1.139,.251,wood);
         B(0,1.173,0,.685,.064,.622,ash,oak,.151)
      }else if(o.kind==='dining'){
         plinth(o);
         heading(x,.489,z+.526,w*.748,'云景餐厅',r.restaurant.goods.map(o=>civicSpec.items[o.key].name).join(' · '));
         for(let i of sides){
            m.disc(x+w*.396*i,1.459,z-.213,.021,1.027,gold,brushed,10);
            m.disc(x+w*.396*i,1.973,z-.213,.128,.059,gold,brushed,14)
         }
         m.panel(x,2.134,z-.219,w,.377,.087,ink,oak);heading(x,2.134,z-.162,w*.741,'观景餐台','SKY   DINING     /     '+r.floor+'F')
      }else if(o.kind==='folio'){
         plinth(o);
         for(let s of sides){
            B(.271*s,.968,0,.549,.026,.588,tone,oak);
            B(.269*s,1.03,0,.532,.11,.56,flax,wool);
            for(let k=0;k<5;k++)B(.269*s,.996+k*.019,.282,.527,.004,.013,white,plain);
            B(.513*s,1.359,-.132,.052,.527,.041,gold,brushed,-.259);
            m.pipe([[x+.201*s,.985,z-.232],[x+.201*s,1.214,z-.251],[x+.201*s,1.419,z-.119]],.017,gold,brushed,7,13);
            B(.269*s,1.095,0,.527,.012,.563,white,plain)
         }
         B(0,1.326,-.066,1.07,.574,.054,wood,oak,-.259);
         B(0,1.039,.059,.019,.128,.47,rose,wool);
         B(.382,1.101,.19,.038,.01,.302,rose,wool);
         let last='';
         const refresh=paper(x,1.339,z-.029,1.028,.533,'阅读台',()=>{},0,-.259,768);
         view.page=(book,page)=>{
           const key=book[0]+page;if(last===key)return;last=key;
           refresh((p,w,h)=>{
             p.fillStyle='#fbebcc';p.fillRect(0,0,w,h);p.fillStyle='#1d574e';p.font='bold '+w*.062+'px serif';
             p.fillText('《'+book[0]+'》',w*.066,h*.205,w*.86);p.font=w*.038+'px serif';
             const lines=book[page+2].match(/.{1,20}/gu);lines.forEach((s,j)=>p.fillText(s,w*.075,h*(.426+.124*j),w*.869));
             p.fillStyle='#a45535';p.fillText(book[1]+'     /     '+(page+1),w*.069,h*.911)
           })
         };const catalog=TwinDesk104.reading(r);view.page(catalog[seed%catalog.length],0);
         if(w>1.9)kit('lamp',x-.849,.951,z-.124,0,.696)
      }else if(o.kind==='lab'){
         plinth(o);
         const type=style(r.sector);
         heading(x,.461,z+.521,w*.654,instrument(r.sector),r.unit+'    /    '+r.floor+'F');
         if(r.sector==='media'){
            // Three independent controls with separate trim scales.
            B(0,1.309,.016,1.041,.708,.094,ink,oak);
            B(0,1.308,-.064,1.142,.711,.095,wood,oak);
            for(let s of sides){
               B(s*.509,1.299,.069,.023,.675,.047,gold,brushed);
               for(let j=0;j<7;j++)B(s*.464,1.108+j*.06,.068,.044,.037,.021,j<4?sky:j<6?gold:rose,beam)
            }
            for(let j=-2;j<=2;j++){
               const u=j*.162;
               m.pole([x+u,1.601,z+.053],[x+u,1.601,z+.126],.043,wood,brushed,13);
               B(u,1.622,.133,.009,.037,.009,white,beam)
            }
            if(w>1.8){
               const X=x+.789;
               m.disc(X,.977,z,.119,.054,ink,brushed,17);
               m.pipe([[X,.981,z],[X+.038,1.178,z-.088],[X+.056,1.346,z-.089],[X,1.363,z+.044]],.017,gold,brushed,7,18);
               m.disc(X,1.433,z+.072,.071,.199,ink,brushed,16);
               for(let i=0;i<7;i++)m.hoop(X,1.395+.019*i,z+.072,.071,.005,gold,brushed,'y',14);
               m.bulb(X,1.529,z+.072,.071,.051,.071,ink,brushed)
            }
            const faders=[],goals=[];
            for(let j=0;j<3;j++){
               const U=(j-1)*.284;
               B(U,1.305,.074,.023,.539,.034,gold,brushed);
               for(let k=0;k<=8;k++)B(U-.063,1.071+.058*k,.076,.037,.011,.017,white,beam);
               const build=(W,D,col,mat)=>{
                  const g0=R8.group('电平推子',g,x+U,1.112,z+D),p=R8.model(g0,false);
                  p.panel(0,0,0,W,.044,.053,col,mat);p.end();return g0
               };
               faders.push(build(.198,.131,j===0?rose:sky,brushed));goals.push(build(.208,.091,white,beam))
            }
            view.mix=(values,goal)=>{for(let j=0;j<3;j++){
               faders[j].position.y=1.071+values[j]*.058;goals[j].position.y=1.071+goal[j]*.058
            }};
            view.mix([2,2,2],[6,3,1]);
            return
         }
         if(r.sector==='energy'||r.sector==='water'){
            const {round}=Finish10;
            round(m,x,.952,z,1.289,.654,.082,.137,ink,brushed,4);
            for(let s of sides){
               const X=x+.313*s;
               m.disc(X,1.159,z-.107,.072,.299,gold,brushed,12);
               m.disc(X,1.041,z-.107,.112,.063,s<0?sky:rose,brushed,13);
               if(r.sector==='energy'){
                  B(s*.306,1.131,.205,.54,.183,.089,ink,brushed);
                  for(let j=0;j<4;j++){
                     const a=s*.306+.121*(j-1.5);
                     B(a,1.129,.261,.074,.118,.045,ash,plain);
                     B(a,1.129,.306,.059,.044,.062,j%2?rose:tone,brushed,0)
                  }
               }else{
                  const Y=1.117;
                  m.pole([X,Y,z],[X,Y,z+.281],.046,gold,brushed,15);
                  m.hoop(X,Y,z+.269,.111,.016,s<0?sky:rose,brushed,'z',24);
                  for(let k=0;k<3;k++)m.pole([X,Y,z+.269],[X+.105*sin(k*TAU/3),Y+.105*cos(k*TAU/3),z+.269],.012,gold,brushed,6)
               }
            }
            const pointers=[],arcs=[];
            for(let i of sides){
               const X=x+i*.325;
               m.pole([X,1.357,z-.127],[X,1.357,z+.062],.277,ink,plain,33);
               m.hoop(X,1.357,z+.066,.272,.018,gold,brushed,'z',33);
               m.pipe([[X,1.341,z-.111],[X,1.146,z-.191],[X+.158*i,1.054,z-.191],[X+.158*i,.937,z+.043]],.052,i<0?sky:rose,brushed,10,18);
               for(let k=0;k<10;k++){
                  const t=(k-4.5)*.47;
                  m.pole([X+.189*sin(t),1.357+.189*cos(t),z+.077],[X+.221*sin(t),1.357+.221*cos(t),z+.077],.008,white,beam,7)
               }
               const base=R8.group('回路压力表',g,X,1.357,z+.087),dial=R8.model(base,false);
               dial.pole([0,-.039,0],[0,.194,0],.016,i<0?sky:rose,plain,9);dial.end();pointers.push(base);
               const ref=R8.group('调度目标',g,X,1.357,z+.131),face=R8.model(ref,false);
               face.panel(0,.23,0,.037,.062,.01,gold,beam);face.end();arcs.push(ref)
            }
            view.adjust=(a,b,c=0,d=0)=>{
               for(let j=0;j<2;j++){pointers[j].rotation.z=(4.5-(j?c:a))*.47;arcs[j].rotation.z=(4.5-(j?d:b))*.47}
            };
            view.adjust(0,2,0,5);return
         }
         const moving=R8.group('测定件',g,x,1.338,z),obj=R8.model(moving,false);
         const target=R8.group('校准指示',g,x,1.338,z),ref=R8.model(target,false);
         const sign=type===1||type===2;
         if(sign){
            const {round}=Finish10;
            round(m,x,.953,z,1.347,.773,.064,.127,ink,brushed,5);
            round(m,x,1.016,z,1.302,.737,.018,.101,gold,brushed,5);
            for(let s of sides){
               const X=x+s*.564;
               m.disc(X,1.339,z-.118,.039,.615,gold,brushed,14);
               for(let Y of [1.071,1.609])m.disc(X,Y,z-.118,.068,.066,tone,brushed,14);
               m.disc(X,1.671,z-.118,.049,.052,wood,oak,14)
            }
            if(type===1){
               // Two bushed columns and a rising silhouette board.
               for(let s of sides){
                  obj.disc(s*.564,0,-.118,.057,.091,tone,brushed,12);
                  obj.panel(s*.526,0,-.118,.138,.052,.091,gold,brushed);
                  for(let i=0;i<12;i++)B(s*.568,1.182+.031*i,-.059,i%3?.042:.067,.006,.009,white,beam)
               }
               obj.panel(0,0,0,1.036,.047,.456,wood,oak,.015);
               obj.panel(0,.03,0,1.022,.018,.442,sky,plain);
               for(let j=-2;j<=2;j++){
                  const U=j*.18,N=1+Math.floor(3*R8.hash(j,seed));
                  for(let i=0;i<N;i++){
                     obj.panel(U,.073+i*.058,-.044,.139,.055,.161,tone,plain);
                     obj.panel(U,.095+i*.058,-.044,.158,.017,.182,white,oak);
                     for(let s of sides)obj.panel(U+.041*s,.073+i*.058,.041,.038,.02,.012,sky,shadedGlass)
                  }
                  obj.panel(U,.11+.058*(N-1),-.044,.165,.018,.195,rose,oak)
               }
               for(let j=-5;j<=5;j++)obj.panel(j*.077,.041,.168,.041,.004,.101,white,plain);
               for(let s of sides)ref.panel(s*.548,0,.033,.118,.019,.197,white,beam);
               ref.panel(0,0,-.231,1.205,.016,.048,white,beam);
               B(0,1.047,.308,.991,.023,.058,tone)
            }else{
               // Twin rails carry a sliding cast-iron numbering head.
               for(let i of sides)m.pole([x-.56,1.402+.089*i,z-.112],[x+.56,1.402+.089*i,z-.112],.026,gold,brushed,11);
               obj.panel(0,.074,-.111,.152,.313,.147,tone,brushed,.024);
               obj.panel(0,.09,.033,.096,.092,.341,tone,brushed,.018);
               obj.disc(0,.052,.176,.069,.127,gold,brushed,18);
               obj.disc(0,.057,.176,.033,.312,ink,brushed,14);
               obj.disc(0,.227,.176,.095,.059,rose,oak,21);
               obj.disc(0,-.14,.176,.029,.112,gold,brushed,13);
               obj.panel(0,-.209,.176,.148,.047,.152,wood,oak,.013);
               obj.panel(0,-.241,.176,.126,.015,.136,0x754032,wool);
               for(let s of sides){
                  B(.492*s,1.086,.143,.063,.112,.266,teal104,brushed);
                  m.pole([x+.414*s,1.116,z+.137],[x+.501*s,1.116,z+.137],.047,white,plain,12)
               }
               paper(x,1.041,z+.13,.914,.367,'凭单',(g,w,h)=>{
                  g.fillStyle='#fff0cf';g.fillRect(0,0,w,h);g.fillStyle='#314f55';
                  g.font='bold '+w*.049+'px sans-serif';g.fillText(r.unit+'    /    '+(1000+seed),w*.036,h*.185);
                  for(let j=0;j<5;j++)g.fillRect(.028*w,h*(.243+j*.141),w*.943,1.8);
                  for(let i=0;i<12;i++)g.fillRect(w*(.053+i*.081),h*.248,1.2,h*.56)
               },0,-PI/2);
               ref.panel(0,-.289,.144,.032,.009,.307,rose,beam)
            }
         }else{
            B(0,1.106,-.183,.304,.318,.207,wood);
            for(let j=0;j<12;j++){
               const a=j*TAU/12;
               m.pole([x+.294*sin(a),1.338+.294*cos(a),z+.082],[x+.321*sin(a),1.338+.321*cos(a),z+.082],.014,white,beam,7)
            }
            m.hoop(x,1.338,z+.07,.342,.026,gold,brushed,'z',34);
            m.pole([x,1.338,z-.151],[x,1.338,z+.036],.314,ink,plain,32);
            obj.pole([0,-.061,.127],[0,.279,.127],.021,rose,plain,9);
            obj.pole([0,0,.115],[0,0,.17],.061,gold,brushed,17);
            ref.panel(0,.306,.128,.069,.085,.046,gold,beam);
            if(type===3)kit('scope',x-.598,.953,z-.033,0,.729);
            else for(let i of sides)m.pipe([[x+i*.152,1.026,z],[x+i*.516,1.093,z],[x+i*.56,1.322,z-.034],[x+i*.296,1.39,z-.018]],.033,c,brushed,7,16)
         }
         obj.end();ref.end();
         view.adjust=(a,b)=>{
            if(type===1){moving.position.y=1.182+a*.031;target.position.y=1.182+b*.031}
            else if(type===2){moving.position.x=x-.385+a*.07;target.position.x=x-.385+b*.07}
            else{moving.rotation.z=-TAU*a/12;target.rotation.z=-TAU*b/12}
         };
         view.adjust(0,(seed+3)%12)
      }
   }
   for(const o of r.parts){
      if(['desk','dining','folio','lab'].includes(o.kind))identity(o);
      if(o.kind==='screen'&&o.z< -4.61&&o.w>1.656)roomMark(o);
      if(['arcSegment','high','cold','marble','feast','pantry','museum','herb','service','bar','panorama'].includes(o.kind))restaurant(o);
      else if(o.kind==='screen')screen(o);
      else if(o.kind==='studio'||o.kind==='forum')studyCase(o);
      else if(o.kind==='stool')kit(o.office?'chair':'reader',o.x,.002,o.z,o.a);
      else if(o.kind==='intake')intake(o);
      else if(o.kind==='shore'){
         const {B,R,p,F}=local(o),w=o.w;
         B(0,.737,0,w,.069,.377,ash);
         B(0,.212,0,w-.061,.054,.327,wood);
         for(let e of sides){
            for(let d of sides)R([e*.912,.014,d*.146],[e*.912,.713,d*.146],.023);
            R([e*.912,.721,-.146],[e*.912,1.502,-.146],.019);
            R([e*.914,1.49,-.151],[e*.914,1.49,.042],.024)
         }
         B(0,1.504,-.048,w,.058,.202,wood);
         B(0,1.464,.009,w-.093,.017,.035,white,beam);
         for(let i=-1;i<=1;i++){
            B(i*.478,.344,-.002,.414,.209,.303,i%2?flax:c,wool);
            B(i*.478,.456,-.002,.428,.023,.309,ash);
            B(i*.478,.359,.154,.137,.061,.009,white,plain)
         }
         if(o.use==='tide'){
            // A curved keel, strakes and two fills of a lateen sail.
            const sail=(t,v)=>[-.676+t*.894*(1-.97*v),.976+.421*v,-.081*sin(PI*v)*sin(PI*t)];
            for(let j=0;j<12;j++)for(let k=0;k<6;k++)F(sail(j/12,k/6),sail((j+1)/12,k/6),sail((j+1)/12,(k+1)/6),sail(j/12,(k+1)/6),j===2?rose:white,wool);
            R([-.681,.891,0],[-.681,1.421,0],.013);
            const keel=(u,v,j)=>[-.243+.617*u,.817+.112*v+.051*u*u,j*(.036+.084*v)*(1-.925*u*u)];
            for(let j of sides)for(let k=-9;k<9;k++){
               const x=k/9,y=x+1/9;
               F(keel(x,0,j),keel(y,0,j),keel(y,1,j),keel(x,1,j),c,oak);
               R(keel(x,1,j),keel(y,1,j),.012)
            }
            B(-.25,.802,0,.548,.061,.169,wood);
            for(let j of sides){
               const x=.619+.144*j;
               R([x,.779,0],[x,1.314+.047*j,0],.017);
               B(x,1.174+.047*j,0,.206,.149,.013,j===1?rose:tone,wool);
               B(x,1.161+.047*j,.011,.205,.049,.014,white,plain)
            }
         }else{
            for(let i=-3;i<=3;i++){
               const x=i*.237,h=.249+.23*R8.hash(i,seed);
               m.disc(...p(x,.822,0),.089,.091,wood,oak,12);
               m.disc(...p(x,.871+h*.5,0),.081,h,sky,softGlass,14);
               m.disc(...p(x,.871+h*.327,0),.061,h*.651,[sky,rose,0x658754,wood][(seed+i+4)%4],plain,11);
               m.disc(...p(x,.882+h,0),.086,.037,gold,brushed,11);
               B(x,.976,.083,.112,.063,.012,white,plain)
            }
         }
      }
      else if(o.kind==='salon')salon1042(o);
      else if(o.kind==='shaft')m.panel(o.x,o.h*.5,o.z,o.w,o.h,o.d,ink,oak);
      else if(o.kind==='presentation')presentation(o);
      else if(o.kind==='viewer')kit('telescope',o.x,.004,o.z,PI);
      else if(o.kind==='divider')m.panel(o.x,o.h*.5,o.z,o.w,o.h,o.d,sky,shadedGlass);
      else if(o.kind==='shelf')shelf(o);
      else if(o.kind==='landmark')island(o);
      else if(o.kind==='cart')kit('cart',o.x,.002,o.z,0,1.37,1.13,1.21);
      else if(o.kind==='staff'){
         for(let s of sides)m.panel(o.x+.663*s,.39,o.z,.093,.754,.612,wood,oak);
         m.panel(o.x,.786,o.z,o.w,.079,o.d,ash,oak);
         kit('terminal',o.x,.826,o.z,o.a===PI?0:PI);kit('lamp',o.x+.603,.826,o.z,PI,.764)
      }
      else if(o.kind==='planter')plant(o);
      else table(o)
   }
   // Mullions follow the two rings, including the leaning upper corner.
   // The original coating still draws the other storeys as a single span.
   if(r.window){
      const [low,high]=r.window;
      for(let j=0;j<low.length;j++){
         const l=(j+1)%low.length,width=hypot(low[l][0]-low[j][0],low[l][2]-low[j][2]);
         const n=max(1,Math.ceil(width/2.226));
         const point=(u,y,offset=.105)=>{
            const f=y/(high[0][1]-low[0][1]);
            const comp=(k,center)=>((low[j][k]*(1-u)+low[l][k]*u)*(1-f)+(high[j][k]*(1-u)+high[l][k]*u)*f)-center;
            const X=comp(0,r.t.x),Z=comp(2,r.t.z),L=1-offset/hypot(X,Z);
            return [X*L,y,Z*L]
         };
         const strip=(a,b,col,mat,off)=>m.face(point(0,a,off),point(1,a,off),point(1,b,off),point(0,b,off),col,mat);
         strip(0,.191,tone,brushed);strip(H-.156,H,wood,oak);
         strip(.179,.211,gold,brushed);strip(H-.232,H-.186,white,beam,.146);
         for(let u=0;u<n;u++)m.pole(point(u/n,.136),point(u/n,H-.091),tier?.047:.054,ink,brushed,6);
         m.pole(point(0,.961),point(1,.961),.026,gold,brushed,6);
         if(width>3.7&&(j+seed)%3===1&&r.sector!=='library'&&r.sector!=='archive'){
            const end=r.sector==='library'?.72:.442;
            const base=(a,b)=>point(a,H-.252-(H*.241+.261*sin(a*5+k))*b,.182+.046*cos(a*29));
            for(let u=0;u<19;u++){
               const l=end*u/19,h=end*(u+1)/19;
               m.face(base(l,0),base(h,0),base(h,1),base(l,1),u%2?flax:ash,wool);
               m.pole(base(l,1),base(h,1),.014,gold,brushed,5)
            }
         }
      }
   }
   // A ribbed ceiling ties the counter to its backing shelves. The inlay
   // at the desk has a run of brass ticks and a hand-woven edge.
   for(const o of r.parts.filter(p=>p.kind==='desk'||p.kind==='folio'||p.kind==='lab'||p.kind==='dining')){
      const {x,z,w}=o;const Y=min(3.237,H-.352);
      const W=w+.871,D=r.open?3.438:2.992;
      const earth=[0x92a68c,0xa97e5a,0xa69b80,0x779293,0x986e64,0x8d8f76,0x789e92,0xb49673][(seed+o.side+8)%8];
      const {round}=Finish10;
      round(m,x,.005,z+.344,W,D,.009,.434,earth,wool,6);
      for(let u of sides){
         m.panel(x+u*(W*.5-.155),.018,z+.344,.033,.007,D-.526,flax,wool);
         m.panel(x,.018,z+.344+u*(D*.5-.175),W-.48,.007,.034,flax,wool)
      }
      for(let j=-6;j<=6;j++)m.panel(x+.149*j,.021,z+.344+D*.5-.283,.062,.009,.062,j%2?gold:white,wool,0,[0,PI*.25,0]);
      canopy1042(o,Y);
      for(let j of sides)for(let v of sides)hang(x+j*1.176,z+v*.962,Y)
   }
   if(!r.open&&(!r.wing||n)){
      const x=0,z=r.t.stop-r.t.z+.442;
      m.disc(x,.011,z,1.064,.015,tone,wool,32);
      for(let i=0;i<12;i++){
         const a=i*PI/6,p=(u,d)=>[x+d*sin(u),.023,z-d*cos(u)];
         m.face(p(a,.176),p(a+.069,.684),p(a,i%2?.769:.932),p(a-.069,.684),i%3?gold:white,brushed)
      }
      for(let s of sides){
         const o=r.parts.find(p=>p.side===s);if(!o)continue;
         const required=(s>0?'←  ':'→  ')+(o.kind==='desk'?r.unit:o.kind==='folio'?'阅览台':o.kind==='dining'?'餐台':instrument(r.sector));
         m.panel(.824*s,2.474,1.116,1.543,.421,.072,tone,oak);
         heading(.824*s,2.474,1.071,1.514,required,r.floor+' F      /      '+r.t.key,PI);
         for(let k of sides)m.disc(.824*s+k*.629,(H+2.677)/2,1.116,.009,H-2.677,gold,brushed,6)
      }
   }
   // Floor guides continue the landing compass to the actual service
   // windows. Keep the shared lanes at grade and free of freestanding signs.
   if(r.open&&!r.top){
      for(const station of r.parts.filter(q=>q.side)){
         const s=station.side,small=r.t.i===2,x=station.x,z=station.z+1.802;
         const q=(u,o)=>[1.228*s+(x-1.228*s)*sin(u*PI*.5)+o*s*sin(u*PI*.5),.022,
                           -.38+(z+.38)*(1-cos(u*PI*.5))+o*cos(u*PI*.5)];
         for(let j=0;j<19;j++){
            const u=j/19,v=u+.049;
            for(const d of [-.139,.113])m.face(q(u,d),q(v,d),q(v,d+.022),q(u,d+.022),j%4?gold:c,brushed);
            if(j%3===0)m.face(q(u,-.061),q(v,-.021),q(v,.023),q(u,.061),tone,oak)
         }
         if(small)continue;
         const a=-s*.469,Y=3.276,U=s*4.191,Z=-1.769,badge={x:U,z:Z,a};
         const {p,B}=local(badge);
         B(0,Y,0,2.307,.583,.081,tone);
         B(0,Y-.313,0,2.308,.028,.087,white,beam);
         const lab=station.kind==='desk'?r.unit:station.kind==='folio'?'档案与图书':instrument(r.sector);
         heading(...p(0,Y,.045),2.136,lab,r.floor+'F　'+(station.kind==='desk'?r.task:'体验台'),a);
         for(let k of sides){const [X,,V]=p(k*.851,Y,0);hang(X,V,Y+.286)}
      }
   }
   // A small dyed field and a reveal under each island leave the middle
   // aisle continuous. Keep overhead work below the lowest soffit.
   for(const o of r.parts){
      if(o.kind==='screen'||o.kind==='shaft'||o.kind==='stool'||['arcSegment','marble','high','viewer'].includes(o.kind))continue;
      const {x,z,w,d}=o;
      m.panel(x,.015,z,w*.942,.016,d*.906,0x80664b,wool,0,[0,o.a,0]);
      if(o.kind==='bench'||o.kind==='circle'||o.kind==='reading'||o.kind==='conference'||o.kind==='display'){
         const R=o.kind==='circle'?1.371:1.135;
         m.disc(x,.009,z,R,.009,(k%2?0x83a49f:0xc8a178),wool,34);
         m.hoop(x,.016,z,R-.083,.008,white,wool,'y',38);
         if(r.restaurant&&o.kind==='circle'&&o.w>1.04){shade(o);continue}
         const Y=min(3.162,H-.45);
         for(let i of [-1,0,1]){
            const l=Y-.373-.166*cos((i+k)*1.52),X=x+i*.426;
            hang(X,z,l);
            const p=(t,b)=>[X+(.067+b*.133)*cos(t),l-.195*b,z+(.067+b*.133)*sin(t)];
            for(let n=0;n<16;n++)m.face(p(n*PI/8,0),p(n*PI/8,1),p((n+1)*PI/8,1),p((n+1)*PI/8,0),n%2?ash:white,wool);
            m.disc(X,l-.203,z,.176,.016,white,beam,16)
         }
      }
   }
   const high=r.open&&!r.top?H-.29:min(H-.178,3.32),Z=r.open?.02:1.766;
   if(!r.open){
      for(let s of sides){
         const X=s*1.242;
         m.panel(X,.016,Z,.036,.006,5.467,gold,brushed);
         m.panel(X,high,Z,.139,.094,6.207,wood,oak);
         m.panel(X,high-.059,Z,.057,.029,6.023,white,beam)
      }
   }
   const face=r.top||r.open||k%3===0;
   if(face){
      const R=r.open?1.491:.926,Y=high-.364;
      for(let j=0;j<3;j++){
         const p=(i,b)=>{let a=i*TAU/44;return [(R+.124*j)*cos(a),Y-.125*j+.134*sin(a*2+seed*.066)+b,Z+(R-.124*j)*sin(a)]};
         for(let i=0;i<44;i++){
            m.face(p(i,0),p(i+1,0),p(i+1,.071),p(i,.071),j===1?c:gold,brushed);
            m.face(p(i,0),p(i+1,0),p(i+1,-.029),p(i,-.029),white,beam);
            if(i%11===0){const [x,y,z]=p(i,.061);hang(x,z,y)}
         }
      }
   }else{
      for(let i=-5;i<=5;i++){
         const z=Z+i*.461;
         if(k%2===0){
            const d=Math.cos(i*.761)*.237;
            m.panel(0,high-.069,z,2.344,.149,.107,ash,oak,0,[0,d,0]);m.panel(0,high-.16,z,2.103,.045,.057,white,beam,0,[0,d,0])
         }else{
            const p=(u,h)=>[u,high-.212+.129*sin(3*u+.637*i)+h,z+.097*cos(u*2)];
            for(let a=-8;a<8;a++){
               const l=a*.148,h=l+.148;
               m.face(p(l,0),p(h,0),p(h,.211),p(l,.211),i%2?wood:flax,oak);
               if(!(i%2))m.face(p(l,0),p(h,0),p(h,-.034),p(l,-.034),white,beam)
            }
         }
      }
   }
   // Light shelves over the two main rooms. Each landing has a separate
   // art selection, aligned to its actual return rather than a glass wall.
   if(!r.open&&(!r.wing||r.n)){
      for(const s of sides){
         const o=r.parts.find(q=>q.kind==='screen'&&q.x*s>1.5&&q.z>.33&&q.z<1.211&&q.w>1.973);
         if(!o)continue;
         const label=r.wings[s],{B,p}=local(o),w=min(2.323,o.w-.349);
         if((o.mode===2||o.mode===0)&&!o.return){
            const stem=['quay','tide','ridges','morning','wood','clock','bridge','valley','dawn','pier','roof','glass','orchids','delta','islands','water'][(seed+(s>0?9:0))%16];
            B(0,1.4,.094,w+.082,w*.5625+.081,.063,gold,brushed);
            const art=Art103.print(g,Art103.index(stem),...p(0,1.4,.133),w,w*.5625,o.a);
            art.userData.isArt104=true
         }
         if(tier)heading(...p(0,o.h-.461,-o.d/2-.072),min(o.w-.19,1.967),label,r.unit,o.a+PI);
         for(let j of sides){
            const base=p(j*w*.297,o.h+.017,.112);
            m.pole(base,[base[0],H-.027,base[2]],.017,gold,brushed,6)
         }
      }
   }
   if(r.open||r.wing&&!n){
      const z=r.t.lz-r.t.z;
      if(r.top||r.n>0||r.t.i>=3){
         m.panel(0,3.374,z+.127,3.438,.744,.109,tone,oak);
         heading(0,3.384,z+.191,2.796,r.name,r.t.key+' 座　/　'+r.label)
      }
   }
   cover();m.end();TwinFurniture104.assemble(g,models,tier);return view
 }
 function links(ctx,lots,g,H,first,second,registry){
   const {m,fine:f,variant:v}=ctx,c=colors[v];
   if(ctx.town.eastCourt){
      // Across the street the floor remains clear from B to D. A folded
      // sun sail and its reflected outline follow the 49-metre span.
      const y=H[first];
      for(let j=0;j<14;j++){
         const X=28.881+3.187*j;
         const p=(u,b)=>[X-.977+1.954*u,y+3.939-.659*sin(PI*u)*(1-.36*b)-.146*b,g+1.577*b+.147*sin((u+j)*2.313)];
         for(let i=0;i<9;i++){
            const a=i/9,b=(i+1)/9;
            for(let s of sides){
               f.face(p(a,0),p(b,0),p(b,s),p(a,s),j%3?flax:c,wool);
               f.pole(p(a,s),p(b,s),.019,gold,R8.luminous,5)
            }
         }
         for(let i of [0,1])for(let k of sides){
            const a=p(i,k);
            f.pole(a,[a[0],y+4.323,a[2]],.014,gold,brushed,5)
         }
      }
      const entries=[['quay','delta','pier','morning','bridge'],['islands','ridges','veil','water','valley'],['roof','towers','wood','clock','wheel'],['dawn','bridge','delta','quay','morning']][v];
      const X=61.094;
      for(let i=-2;i<=2;i++){
         const x=X+2.063*i,Z=g-2.358;
         f.panel(x,y+1.541,Z,1.892,1.217,.084,wood,oak);
         Art103.print(ctx.group,Art103.index(entries[i+2]),x,y+1.541,Z+.046,1.781,1.002);
         f.panel(x,y+2.291,Z,1.71,.054,.147,white,R8.luminous);
         for(const k of sides)f.pole([x+k*.709,y+1.991,Z],[x+k*.709,y+4.287,Z],.014,gold,brushed,6);
         ctx.box(x,Z,1.898,.128,y+.93,y+2.311,'display')
      }
      const eye=ctx.at(X,y,g-.737),name=ctx.town.name+' · 连桥摄影展';
      const a=R8.action(eye.x,eye.y,eye.z,1.125,name,()=>{
         let i=0;
         Trips.begin({kind:'twinGallery104',title:name,buttons:[['KeyA','上一幅',()=>i=i===-2?2:i-1],['KeyD','下一幅',()=>i=i===2?-2:i+1],
           ['KeyF','留影',()=>Trips.snapshot(name)],['KeyE','离开',()=>Trips.leave()]],
           tick(){const key=entries[i+2],k=Art103.index(key);Trips.status(Art103.title(k),Art103.medium(k)+'　'+(i+3)+' / 5')},
           lens(){Trips.gaze(ctx.at(X+2.063*i,y+1.544,g-.841),ctx.at(X+2.063*i,y+1.541,g-2.358),45)}
         })
      },()=>abs(P.y-eye.y)<1.02,.392);
      registry.push({site:ctx.id,floor:first+1,name,position:eye.toArray(),action:a})
   }
   // Opposite the projection targets, a perforated lantern train and a
   // kinetic dial fold along the bridge. Leave the ±1.744 m glass lane.
   for(const [j,i] of [first,second].entries()){
      const y=H[i],z=g+(j?-1:1)*2.381;
      for(let n=-4;n<=4;n++){
         const x=n*1.591;
         const p=(u,s)=>{
            const d=sin(PI*u),h=j?.283+.226*cos(v+n):.681+.164*cos(v*.935+n);
            return [x+(u-.5)*1.546,y+4.115-d*h+s*.079,z+(g-z)*(.127*d+.013)+s*.139]
         };
         for(let l=0;l<13;l++){
            const a=l/13,b=(l+1)/13;
            f.face(p(a,0),p(b,0),p(b,1),p(a,1),n%2?c:gold,brushed);
            f.face(p(a,0),p(b,0),p(b,-.21),p(a,-.21),white,R8.luminous)
         }
      }
      const X=j?5.442:-5.442,Y=y+1.498;
      m.panel(X,Y,z,.846,.93,.094,c,oak,.032);
      const base=R8.group('云桥 · 四时转轮',ctx.group,X,Y,z+(j?.071:-.071),j?0:PI);
      const q=R8.model(base,false),wheel=R8.group('陶釉指针',base),needle=R8.model(wheel,false);
      q.hoop(0,0,.051,.36,.019,gold,brushed,'z',36);
      for(let k=0;k<8;k++){
         const a=k*TAU/8;q.pole([.29*sin(a),.29*cos(a),.056],[.29*sin(a),.29*cos(a),.093],k===0?.049:.028,k?white:rose,R8.luminous,12)
      }
      needle.pole([0,-.052,.116],[0,.264,.116],.019,gold,brushed);
      needle.pole([0,0,.092],[0,0,.151],.052,white,R8.luminous);
      needle.end();q.end();ctx.box(X,z,.861,.465,y+1.016,y+1.989,'display');
      const at=ctx.at(X,y,g+(j?-1:1)*1.025),target=ctx.at(X,Y,z),name=ctx.town.name+' · '+(j?'月相转轮':'航向转轮');
      const act=R8.action(at.x,at.y,at.z,1.027,name,()=>{
         let cursor=0,round=0;
         const goal=()=>((v+3*j+5*round)%7)+1;
         const shift=n=>{cursor=(cursor+n+8)%8;wheel.rotation.z=-cursor*TAU/8};
         shift(0);
         Trips.begin({title:name,kind:'twinDial104',buttons:[['KeyA','左转',()=>shift(-1)],['KeyD','右转',()=>shift(1)],
            ['Space','对位',()=>{if(round===3)round=0;else if(cursor===goal())round++},'main'],['KeyF','拍照',()=>Trips.snapshot(name)],['KeyE','离开',()=>Trips.leave()]],
            tick(){Trips.status(round===3?'三次对位完成':'从顶端红点顺时针数 '+goal()+' 格','当前 '+cursor+' 格　共 '+round+' / 3',round/3)},
            lens(){Trips.gaze(new V(at.x,at.y+1.561,at.z),target,49)},free(){shift(0)}})
      },()=>abs(P.y-at.y)<1.02,.38);
      registry.push({site:ctx.id,floor:i+1,name,position:at.toArray(),action:act})
   }
 }
 const guide1042={stack:'本馆索引',plan:'模型导览',sample:'样本手册',survey:'水务图册',tide:'港口观测簿',forest:'林相手册',
      studio:'演播室导读',bread:'面包房导览',gift:'伴手礼图册',brief:'办事导览'};
 return {guide1042,exhibits,meal,terrace,visit,device:instrument,build,operate,links}
})();
