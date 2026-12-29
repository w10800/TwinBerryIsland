// 湾心酒店 · 岸厅和楼层小客厅。物理支撑与室内陈设共用米制平面。
// Room furniture uses the room's existing cutaway range. Prototypes share
// geometry, bindings and plates. The 16 suites keep separate cards and actions.
function Hotel103(kit){
 const {X,Z,F,H,Y2,sky,roof,fixed,action,stays,roomHere,sit,rounded,lathe,wood,metal,mat,fabric,glass,lights,finish,stone,leaves,sign,near,root}=kit;
 const {model,group}=R8;
 const ink=0x253b42,walnut=0x765340,ash=0xd4b58b,cork=0xb38b61,lagoon=0x407777,plaster=0xf1ebde,paper=0xfff5df,gold=0xbf9863,brass=0x96734e;
 const shadow=0x47382e,copper=0xb2654b,light=0xffdf9b,skyBlue=0x688592;
 const shell=finish(R8.plain,'贝灰微水泥');
 const old=shell.onBeforeCompile;
 shell.customProgramCacheKey=()=>'bay103-ivory';
 shell.onBeforeCompile=(sh,...args)=>{
    old(sh,...args);
    sh.uniforms.limeSpeck103={value:lut};
    sh.fragmentShader='uniform sampler2D limeSpeck103;\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>',`
       vec2 xy103=bayPoint.xz+bayPoint.y*vec2(.679,.58);
       vec2 noise103=texture2D(limeSpeck103,xy103*.045).gb-.5;
       float powder103=texture2D(limeSpeck103,xy103*.31).g-.5;
       diffuseColor.rgb*=vec3(.985,.966,.938)*(.98+.106*noise103.x+.095*noise103.y+.143*powder103);
       #include <normal_fragment_begin>`)
 };
 const canvas=finish(R8.wool,'细织壁布');
 const seats=[],artwork=[],wings=[],screens=[],parts=new Map();
 const palette=[
  [0x306466,0xf0e4cf,0xbf9262,0x849e92],[0x975843,0xe4ceb0,0x806d5c,0x999378],
  [0x39536a,0xe6e5db,0xb5875e,0x778795],[0x585552,0xe4d4bf,0xaa885f,0x857568]
 ];
 function item(parent,key,x,y,z,a,paint){
    let proto=parts.get(key);
    if(!proto){
      proto=new T.Group();proto.name='湾心 · '+key;
      const m=model(proto,false);paint(m);m.end();parts.set(key,proto)
    }
    const o=proto.clone();o.position.set(x,y,z);o.rotation.y=a;parent.add(o);
    return o
 }
 function point(x,y,z,a,u,h,v){return [x+u*cos(a)+v*sin(a),y+h,z+v*cos(a)-u*sin(a)]}
 const dye=(c,d)=>new T.Color(c).multiplyScalar(d).getHex();
 function panel(m,x,y,z,w,h,d,c,v,a=0,r=0){m.panel(x,y,z,w,h,d,c,v,r,[0,a,0])}
 function portrait(m,x,y,z,w,a,index,card=false){
   const h=w*9/16,b=card?.131:Math.min(.102,w*.051),s=card?.039:.019;
   const place=(u,v,p)=>point(x,y,z,a,u,v,p);
   const board=(u,v,p,W,H,D,c,vn)=>panel(m,...place(u,v,p),W,H,D,c,vn,a);
   const W=w+2*b,D=h+2*b;
   board(0,0,-.002,W+2*s,D+2*s,.084,walnut,wood);
   board(0,0,.042,W,D,.011,0x433b34,mat);
   board(0,0,.056,W-.038,D-.038,.021,0xf2e7d0,canvas);
   for(const j of [-1,1]){
     board(j*(W+s)/2,0,.038,s,D+s*2,.097,brass,metal);
     board(0,j*(D+s)/2,.038,W,s,.097,brass,metal);
     board(j*(w+.011)*.5,0,.070,.011,h+.022,.008,0x685743,mat);
     board(0,j*(h+.011)*.5,.070,w,.011,.008,0x685743,mat)
   }
   const face=Art103.print(m.parent,index,...place(0,0,.077),w,h,a);
   if(!card)return face;
   const cc=place(W*.402,-D*.5-.172,-.004),id=String(index+1).padStart(2,'0');
   board(W*.402,-D*.5-.172,-.028,.719,.206,.042,brass,metal);
   const tag=R8.signTexture(560,150,(g,V,H)=>{
      g.fillStyle='#ede4d0';g.fillRect(0,0,V,H);
      g.fillStyle='#784d28';g.font='48px Georgia';g.fillText(id,24,81);
      g.fillRect(99,21,2,103);g.fillStyle='#203a3a';
      g.font='600 39px "PingFang SC",sans-serif';g.fillText(Art103.title(index),126,65,398);
      g.font='25px "PingFang SC",sans-serif';g.fillText(Art103.medium(index),128,112,394)
   },'馆签 · '+id);
   R8.printOn(m.parent,tag,...cc,.676,.181,a);
   artwork.push({index,x,y,z,w,h,a,face});
   return face
 }
 function poolShade(m,x,y,z,w,d,opacity=.26){
    // Biased fabric shadows never become a second walking surface.
    const ps=poolShade.tex||(poolShade.tex=R8.canvasTexture(96,96,(c,w,h)=>{
       const q=c.createRadialGradient(48,48,5,48,48,48);
       q.addColorStop(0,'#fff');q.addColorStop(.42,'rgba(255,255,255,.83)');
       q.addColorStop(.74,'rgba(255,255,255,.33)');q.addColorStop(1,'rgba(255,255,255,0)');
       c.fillStyle=q;c.fillRect(0,0,w,h)
    },'脚座漫影'));
    if(!poolShade.plane)poolShade.plane=new T.PlaneGeometry(1,1).rotateX(-PI/2);
    poolShade.mats??=new Map();
    if(!poolShade.mats.has(opacity))poolShade.mats.set(opacity,new T.MeshBasicMaterial({map:ps,color:0x271b18,transparent:true,depthWrite:false,opacity,polygonOffset:true,polygonOffsetFactor:-.55,polygonOffsetUnits:-.5}));
    const q=R8.draw(m.parent,poolShade.plane,poolShade.mats.get(opacity),'漫影',false);
    q.position.set(x,y,z);q.scale.set(w,1,d);q.renderOrder=1
 }
 function cup(m,x,y,z,r=.086,c=paper){
   const a=r/.086;
   lathe(m,x,y,z,[[0,0],[.096*a,0],[.114*a,.012],[.101*a,.015],[0,.013]],c,mat,24);
   lathe(m,x,y+.013,z,[[0,0],[.046,0],[.054,.009],[.068,.091],[.064,.094],[.058,.089],[.045,.03],[0,.022]],c,mat,24,a,a);
   m.disc(x,y+.092,z,.058*a,.002,0x633213,mat,23);
   m.hoop(x+.068*a,y+.068,z,.031,.007,c,mat,'z',14)
 }
 // The two galleries use different crafts. All the books in a cabinet
 // share one page of titles, so rows of spines cost a single draw.
 const bindingNames=['潮汐表','湾心画册','望星图谱','南岛草木','海鸟手札','桨与帆','林间的光','岛上食记','云瀑游记','珊瑚志','海上建筑','风从东来','港口散步','岛屿地理','浅滩图鉴','海风食谱'];
 const spines=R8.canvasTexture(1024,384,(c,W,H)=>{
    c.textAlign='center';c.textBaseline='middle';
    for(let j=0;j<16;j++){
       const x=j*64+32;
       c.fillStyle=['#153d4c','#f6e1b5','#57654d','#9c4f37','#dec691','#f5eadd','#3e5769','#6f6a5a'][j%8];
       c.fillRect(j*64,0,64,H);
       c.fillStyle=(j%8===1||j%8===4||j%8===5)?'#233c40':'#f8e1b7';
       c.font='600 36px "Songti SC",serif';
       [...bindingNames[j]].forEach((letter,i)=>c.fillText(letter,x,83+47*i,50));
       c.font='23px Georgia';c.fillText(String(j+1).padStart(2,'0'),x,H-44);
       c.fillRect(x-27,j%3?32:54,54,4);c.fillRect(x-27,H-23,54,2);
       c.beginPath();c.moveTo(x,275);c.lineTo(x-9,299);c.lineTo(x+9,299);c.closePath();c.fill()
    }
 },'湾心书脊 · 岛屿文库');
 const leafPaper=R8.phong('湾心 · 签条',0xffffff,11,0x0e0d09,{map:spines,emissiveMap:spines,emissive:0x54504a,side:T.FrontSide});
 function bookFace(parent,books){
    const p=[],uv=[],ix=[];
    for(let [x,y,z,w,h,j] of books){
       const n=p.length/3;
       p.push(x-w/2,y,z,x+w/2,y,z,x+w/2,y+h,z,x-w/2,y+h,z);
       const l=(j+.053)/16,r=(j+.947)/16;
       uv.push(l,.012,r,.012,r,.986,l,.986);ix.push(n,n+1,n+2,n,n+2,n+3)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    R8.draw(parent,g,leafPaper,'阅读室 · 书脊',false)
 }
 const tableCards=new Map();
 function folio(parent,x,y,z,w,d,a,k=0){
    if(!tableCards.has(k)){
      const map=R8.canvasTexture(768,480,(c,W,H)=>{
        c.fillStyle='#f1e3c8';c.fillRect(0,0,W,H);
        const text=['洋流手记','岛上花期','环岛航线','屋顶观星'][k];
        const title=['CURRENTS','BLOOM','PASSAGE','STAR ATLAS'][k];
        const note=[['涨潮时，水从北侧浅滩','绕过沙洲，在灯塔下','卷起细密的白浪。'],['木棉先开，白兰随后。','入夜去栖花温室，','沿着花墙散步。'],['到潮汀码头看船。','午后沿滨海长廊，','去书房借一本书。'],['夜里登上二十层，','在风庭水镜南侧，','能看见山后的星。']][k];
        c.fillStyle='#273e47';c.font='26px Georgia';c.fillText(title,36,62);
        c.font='600 53px "Songti SC",serif';c.fillText(text,34,144);
        c.font='29px "Songti SC"';note.forEach((line,i)=>c.fillText(line,35,220+47*i,300));
        c.fillStyle='#995e45';c.fillRect(35,366,285,3);c.font='22px Georgia';c.fillText('C R E S C E N T    /    0'+(k+1),35,407);
        c.fillStyle='#193f52';c.fillRect(404,28,334,420);c.save();c.beginPath();c.rect(404,28,334,420);c.clip();
        for(let j=0;j<34;j++){
          c.beginPath();c.lineWidth=1.65;c.strokeStyle=j%5?'#a0c4bd':'#e1b86c';
          for(let i=0;i<=78;i++){
            const t=TAU*i/78,r=39+j*6.06+12*sin(4*t+1.1*k+.06*j)+15*cos(2*t+.4*k)+4*sin(8*t-.28*j);
            c.lineTo(577+cos(t)*r*.83,239+sin(t)*r+.126*r*cos(3*t+k))
          }c.stroke()
        }
        c.restore();const g=c.createLinearGradient(348,0,417,0);g.addColorStop(0,'#32231500');g.addColorStop(.5,'#3223156b');g.addColorStop(1,'#32231500');
        c.fillStyle=g;c.fillRect(348,0,70,H)
      },'湾心指南 · '+k);
      tableCards.set(k,R8.phong('湾心导览印刷页',0xffffff,11,0x15120f,{map,emissiveMap:map,emissive:0x595550}))
    }
    const page=folio.geom||(folio.geom=new T.PlaneGeometry(1,1));
    const p=R8.draw(parent,page,tableCards.get(k),'湾心指南 · 展页',false);
    p.scale.set(w*.95,d*.941,1);p.position.set(x,y+.0375,z);p.rotation.set(-PI/2,a,0,'YXZ')
 }
 // Fired ceramic, bent rattan and patinated metal. No flat poster is
 // used for these textured objects on the short return of each lounge.
 function hanging(parent,x,y,z,k,side){
   const label=['洄游','晓帆','浪弦','蕨影'][k],key=label+(side>0?'·东':'·西');
   item(parent,key,x,y,z,0,m=>{
     const [deep,pale,trim,accent]=palette[(k+(side>0?2:0))%4];
     const W=2.593,H=1.719;
     panel(m,0,0,.063,W+.121,H+.121,.121,walnut,wood);
     panel(m,0,0,.127,W,H,.03,k%2?plaster:deep,k%2?shell:canvas);
     for(let side of [-1,1]){
       panel(m,side*(W/2+.026),0,.131,.013,H+.053,.028,brass,metal);
       panel(m,0,side*(H/2+.026),.131,W+.045,.013,.028,brass,metal)
     }
     const curve=(path,r,c,v=metal)=>m.pipe(path,r,c,v,6,17);
     if(k===0){
       for(let j=0;j<17;j++){
         const a=TAU*j/17+.027*sin(j*3),q=(j%3?.71:.55)+.017*(j%5),cx=1.37*q*cos(a),cy=.79*q*sin(a),b=a+PI/2;
         const f=(p,h,d)=>[cx+p*cos(b)-h*sin(b),cy+p*sin(b)+h*cos(b),.183+d];
         const color=j%6?j%3?pale:accent:gold;
         m.bulb(cx,cy,.186,.154,.04,.027,color,metal,[0,0,b]);
         m.face(f(-.129,0,.003),f(-.202,.062,.014),f(-.18,0,.019),f(-.202,-.061,.014),color,metal);
         m.bulb(...f(.096,0,.023),.009,.009,.009,ink,metal)
       }
     }else if(k===1){
       for(let j=-1;j<=1;j++){
         const x=j*.718,h=.91+(1-Math.abs(j))*.413,b=-.479+.047*j;
         const a=[x,b+h,.168];
         m.pole([x,b,.164],a,.009,brass,metal,6);
         for(let s of [-1,1]){
           const d=s===1?.252:.347,c=s<0?[copper,lagoon,ink][j+1]:0xcdaf7e;
           let p=u=>[x+s*(.014+u*d),b+.058+(1-u)*(s<0?h-.106:h*.69),.163+.096*sin(PI*u)];
           for(let u=0;u<8;u++)m.face(p(u/8),p((u+1)/8),[x+s*(.014+d*(u+1)/8),b+.04,.167],[x+s*(.014+d*u/8),b+.04,.167],c,canvas)
         }
         curve([[x-.34,b-.021,.155],[x,b-.066,.178],[x+.334,b-.025,.155]],.029,walnut,wood)
       }
     }else if(k===2){
       for(let j=0;j<19;j++){
          const path=[];
          for(let i=0;i<=24;i++){
            const u=i/24,t=(u-.5)*2;
            path.push([1.193*t,.045*(j-9)+.184*sin(PI*t+j*.198)+.154*cos(4.7*t+.072*j),.167+.049*sin(PI*u)])
          }
          curve(path,j%5?.008:.017,j%5?(sin(.91*j)>.5?pale:accent):gold)
       }
     }else{
       for(let i=0;i<3;i++){
         const x=(i-1)*.574,b=-.748,t=i===1?.728:.517,d=i===0?-.346:.339;
         const p=u=>[x+d*u*u,b+(t-b)*u,.169+.031*u];
         curve([p(0),p(.45),p(.8),p(1)],.011,brass);
         for(let j=1;j<=11;j++){
            const s=j%2?1:-1,r=p(j/12),a=.247+j*.057,l=.193-.079*j/12;
            m.bulb(r[0]+s*l*.78*cos(a),r[1]+l*.8*sin(a),r[2],l,.048,.018,i===1?deep:lagoon,mat,[0,0,s*a])
         }
       }
     }
     panel(m,0,H/2+.342,.184,2.11,.056,.358,walnut,wood);
     panel(m,0,H/2+.309,.288,2.02,.024,.048,light,lights);
     panel(m,0,-1.237,.247,2.65,.112,.462,trim,wood);
     for(let s of [-1,1])panel(m,s*1.069,-1.437,.229,.053,.395,.387,brass,metal);
     lathe(m,-.922,-1.177,.274,[[.067,0],[.112,.116],[.053,.217],[.043,.317],[.037,.317],[.038,.26]],deep,mat,16);
     curve([[-.922,-.893,.271],[-.907,-.714,.256],[-.861,-.631,.305]],.005,lagoon,mat);
     for(let j=0;j<3;j++)m.bulb(-.893+j*.025,-.683+j*.027,.32,.041,.02,.033,paper,mat,[0,0,.28*j]);
     for(let j=0;j<2;j++)Haven.book(m,.788,-1.176+.061*j,.267,.521,.248,j?accent:walnut,-.1+j*.138,.054)
   })
 }
 const rugs=new Map();
 function weave(parent,x,z,w,k,view){
    // Woven outline, broken wefts and an asymmetrical coastal field.
    // Eight shared tiles. Keep the centre quiet under the furniture.
    const id=k+(view?0:4);
    if(!rugs.has(id)){
       const hex=v=>'#'+v.toString(16).padStart(6,'0');
       const colors=palette[k].map(hex),[deep,pale,trim,accent]=colors;
       const map=R8.canvasTexture(512,640,(c,W,H)=>{
          c.fillStyle=view?accent:pale;c.fillRect(0,0,W,H);
          const stroke=(col,alpha,s)=>{c.strokeStyle=col;c.globalAlpha=alpha;c.lineWidth=s};
          c.save();c.beginPath();c.rect(25,25,W-50,H-50);c.clip();
          if(view){
            for(let j=-23;j<=36;j++){
               stroke(j%5?pale:deep,j%5?.24:.3,j%5?1.7:2.6);
               c.beginPath();
               for(let i=0;i<=96;i++){
                 let t=i/96,b=H*(.575+.37*cos(t*4.1+k*.46));
                 c.lineTo(W*t,b+13.47*j+27*sin(t*8+j*.114)+11*cos(13*t+k))
               }
               c.stroke()
            }
          }else{
            stroke(deep,.16,2.2);
            for(let i=-2;i<=6;i++)for(let j=-2;j<=7;j++){
              const a=93*i+(j%2)*46,b=98*j;
              c.beginPath();c.moveTo(a-48,b);c.bezierCurveTo(a-22,b+21,a-12,b+62,a,b+74);
              c.bezierCurveTo(a+12,b+62,a+22,b+21,a+48,b);c.stroke()
            }
          }
          c.restore();
          for(let [a,s,col] of [[2,4,deep],[9,2,trim],[15,3,deep],[24,1.7,deep]]){
             stroke(col,.83,s);c.strokeRect(a,a,W-2*a,H-2*a)
          }
          for(let i=0;i<16;i++){
             c.fillStyle=deep;c.beginPath();c.moveTo(31+i*30,13);c.lineTo(35+i*30,17);c.lineTo(31+i*30,21);c.lineTo(27+i*30,17);c.closePath();c.fill()
          }
          let seed=1037+k;
          for(let i=0;i<32400;i++){
             seed=(Math.imul(1664525,seed)+1013904223)>>>0;
             c.globalAlpha=.024+(seed&3)*.012;c.fillStyle=seed&16?'#211800':'#ffffff';
             c.fillRect((seed>>>6)%W,(seed>>>16)%H,1+(seed&1),2+(seed%4))
          }
          c.globalAlpha=1
       },'经纬 · '+id);
       rugs.set(id,R8.phong('湾心 · 织毯 '+id,0xffffff,9,0x15181a,{map,emissiveMap:map,emissive:0x393432}))
    }
    const geom=weave.g||(weave.g=new T.PlaneGeometry(1,1).rotateX(-PI/2));
    const o=R8.draw(parent,geom,rugs.get(id),'湾心 · 手结毯',false);
    o.position.set(x,.03,z);o.scale.set(w-.128,1,6.422)
 }
 function openFolio(r,book){
    const labels=['洋流手记','岛上花期','环岛航线','屋顶观星'];
    const right=new V(),normal=new V(0,0,1),low=new V(0,-1,0),centre=new V(),eye=new V(),q=new T.Quaternion();
    const original=book.material,story={kind:'rest9',title:r.code+' · 岛志',exit:{...P},pad:true};
    const start=Array.from(tableCards).find(pair=>pair[1]===original)?.[0]??0;
    let page=start,detail=false;
    const change=n=>{
       page=(page+n+4)%4;book.material=tableCards.get(page);
       story.pan=0;story.tilt=0;
       Trips.status(labels[page]+'　'+(page+1)+' / 4','左右翻阅 · C 看近处 · E 合起')
    };
    story.buttons=[['KeyA','上一页',()=>change(-1)],['KeyD','下一页',()=>change(1)],
       ['KeyC',()=>detail?'整页':'近读',()=>{detail=!detail;change(0)}],
       ['KeyE','合起',()=>Trips.leave(true),'main']];
    story.enter=()=>change(0);
    story.free=()=>{book.material=original};
    story.tick=(dt,axes)=>{
       if(!stays(r)){Trips.leave(true);return}
       story.pan=clamp(story.pan,-.106,.106);story.tilt=clamp(story.tilt+axes.v*dt*.098,-.062,.062)
    };
    story.lens=()=>{
       book.getWorldPosition(centre);book.getWorldQuaternion(q);
       normal.set(0,0,1).applyQuaternion(q);
       low.set(0,-1,0).applyQuaternion(q);
       centre.addScaledVector(low,-story.tilt).addScaledVector(right.set(1,0,0).applyQuaternion(q),story.pan);
       eye.copy(centre).addScaledVector(normal,.387).addScaledVector(low,.208);
       const vertical=innerHeight>innerWidth;
       Trips.gaze(eye,centre,vertical?(detail?36:65):(detail?23:38))
    };
    Trips.begin(story)
 }
 function useScope(r,x,y,z){
    const power=[2,4,7],base=1.071;
    let index=0;
    const session={kind:'rest9',title:r.code+' · 观景镜',pad:true,exit:{...P}};
    const current=()=>power[index]+'×';
    session.buttons=[
      ['KeyQ',()=>current()+' 换倍率',()=>{index=(index+1)%power.length;optics.reset()}],
      ['Space','拍照',()=>Trips.snapshot('湾心 · '+r.code+' 望海 '+current())],
      ['KeyE','离开',()=>Trips.leave(true),'main']
    ];
    const turn=(a,b)=>{
       const v=1.9/power[index];
       session.pan=clamp(session.pan+a*v,-1.118,1.118);
       session.tilt=clamp(session.tilt+b*v,-.628,.524)
    };
    session.spin=turn;
    session.tick=(dt,j)=>{
       if(!stays(r)){Trips.leave(true);return}
       turn(dt*j.h,dt*j.v);
       Trips.status('观景镜  '+current(),'拖动环顾 · Q 换倍率 · 空格拍照')
    };
    session.lens=()=>Trips.camera(x,y,z,PI/2+session.pan,-.093+session.tilt,2*Math.atan(Math.tan(base/2)/power[index])/rad);
    Trips.begin(session)
 }
 function softTrack(parent,r,side,t,wide){
    // Share just two pleated panels between floors. The free edge leads
    // the travelling folds very slightly at the hem.
    let proto=softTrack.node;
    if(!proto){
       const geo=new T.BufferGeometry(),v=[],ix=[],rgb=[];
       for(let j=0;j<=8;j++)for(let k=0;k<=88;k++){
         const u=k/88,h=j/8,a=TAU*9*u+.37*sin(u*11+h*2.1)+.28*(1-h)*sin(4*u);
         const p=.906+.059*cos(a)+.033*h,d=.091*sin(a)+.023*cos(2*a)+.034*sin(u*8+h*2.6)*(1-h);
         v.push(u*5.634,.052+h*3.276+.017*cos(a)*Math.pow(1-h,7),d);
         rgb.push(p,p*.904,p*.733);
         if(j&&k){const n=j*89+k;ix.push(n-90,n-89,n,n-90,n,n-1)}
       }
       geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
       geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(ix);geo.computeVertexNormals();
       const linen=finish(R8.wool,'东窗软纱');
       linen.side=T.DoubleSide;
       proto=softTrack.node=new T.Mesh(geo,linen);
       proto.name='湾心 · 拼幅窗帘';proto.receiveShadow=true
    }
    const drape=proto.clone();drape.position.set(side*(wide-.197),0,5.565);
    drape.rotation.y=PI/2;drape.scale.x=.113;parent.add(drape);
    r.curtains.push(drape)
 }
 function pages(m,x,y,z,w,d,a=0,k=0){
   const put=(u,h,v,W,H,D,c,r=0)=>m.panel(...point(x,y,z,a,u,h,v),W,H,D,c,mat,0,[0,a,r]);
   for(const s of [-1,1]){
     put(s*w*.244,.009,0,w*.489,.018,d,walnut,s*.02);
     put(s*w*.242,.024,0,w*.477,.021,d*.96,paper)
   }
   put(0,.034,.021,w*.018,.009,d+.031,lagoon);
   folio(m.parent,x,y,z,w,d,a,k)
 }
 // Bentwood sides follow the edge of the upholstery. Arms dip toward
 // the floor, leaving room for the person seated on the front cushion.
 function chair(parent,x,y,z,a,t,intimate=false){
    const [deep,pale,trim,accent]=palette[t];
    return item(parent,'环抱椅'+t+(intimate?'·邻座':''),x,y,z,a,m=>{
       const body=intimate?deep:pale;
       for(const s of [-1,1])for(const d of [-1,1]){
         m.pole([s*.351,.016,d*.281],[s*.263,.309,d*.208],.03,walnut,wood,9);
         m.disc(s*.351,.025,d*.281,.035,.024,brass,metal,9)
       }
       lathe(m,0,.216,-.026,[[0,.006],[.335,.006],[.407,.046],[.432,.112],[.429,.127],[0,.127]],trim,wood,28,1,.967);
       lathe(m,0,.307,-.028,[[.058,.004],[.355,.009],[.408,.052],[.426,.092],[.425,.151],[.406,.187],[.364,.205],[.157,.21],[0,.214]],body,fabric,32,1,.965);
       m.hoop(0,.46,-.028,.424,.008,trim,fabric,'y',32);
       const pt=(k,d,q)=>{
          const u=(k/26-.5)*3.677;
          return [sin(u)*(.518+d),.268+(.472+.293*cos(u))*q,-.049-cos(u)*(.482+d+.091*q)]
       };
       for(let j=0;j<26;j++){
          const p=(i,d,q)=>pt(j+i,d,q);
          m.face(p(0,.0,0),p(0,.0,1),p(1,.0,1),p(1,.0,0),trim,wood);
          m.face(p(1,-.076,0),p(1,-.076,1),p(0,-.076,1),p(0,-.076,0),body,fabric);
          m.face(p(0,-.076,1),p(1,-.076,1),p(1,0,1),p(0,0,1),trim,wood);
          m.pole(p(0,-.013,1),p(1,-.013,1),.009,brass,metal,6);
          if(j===0||j===25){const k=j===0?0:1;
             m.face(p(k,0,0),p(k,-.076,0),p(k,-.076,1),p(k,0,1),walnut,wood)}
       }
       m.panel(0,.713,-.33,.567,.4,.165,intimate?accent:deep,fabric,.079,[-.225,.01,.056]);
       for(const s of [-1,1])m.panel(s*.19,.702,-.232,.014,.355,.012,trim,fabric,0,[-.225,.01,.056]);
       poolShade(m,0,.01,0,1.476,1.335,.36)
    })
 }
 function table(parent,x,y,z,t,kind){
   const [deep,pale,trim]=palette[t];
   item(parent,'边几'+t+'·'+kind,x,y,z,0,m=>{
      lathe(m,0,0,0,[[.233,0],[.279,.014],[.238,.05],[.106,.092],[.075,.422],[.223,.463]],trim,metal,24);
      m.disc(0,.49,0,.41,.06,pale,mat,36);
      m.hoop(0,.499,0,.404,.009,brass,metal,'y',34);
      if(kind===0){
         pages(m,-.1,.521,.072,.36,.246,-.32,t);cup(m,.153,.52,-.127,.073)
      }else if(kind===1){
         for(let j=0;j<2;j++)cup(m,.222*(j?1:-1),.52,.109,.074);
         lathe(m,0,.52,-.079,[[.053,0],[.104,.05],[.105,.095],[.074,.13],[.082,.146],[0,.153]],deep,mat);
         m.disc(0,.686,-.079,.026,.028,brass,metal);
         m.pipe([[.061,.575,-.083],[.144,.634,-.096],[.165,.677,-.13]],.016,deep,mat,8)
      }else if(kind===2){
         m.disc(0,.53,0,.289,.022,ink,mat,32);
         for(let i=0;i<6;i++)m.bulb(.154*sin(i*TAU/6),.612,.154*cos(i*TAU/6),.09,.074,.09,[0xd1783e,0x9f435c,0x9cbe69][i%3],mat);
         cup(m,.249,.525,.194,.073)
      }else{
         lathe(m,0,.52,0,[[.066,0],[.091,.094],[.068,.161],[.027,.201],[.026,.296]],deep,mat,22);
         leaves(m,0,.803,0,.167,8,true);pages(m,-.112,.52,.211,.317,.183,.18)
      }
      poolShade(m,0,.011,0,1.112,1.126,.31)
   })
 }
 function pendant(parent,x,y,z,h,t){
    item(parent,'透光罩'+t+'·'+Math.round(h*100),x,y,z,0,m=>{
      m.disc(0,h-.022,0,.095,.043,brass,metal,16);
      m.pole([0,h-.023,0],[0,2.373,0],.009,ink,metal,6);
      lathe(m,0,2.175,0,[[0,0],[.119,.004],[.239,.058],[.238,.193],[.142,.314],[.04,.34]],paper,canvas,24);
      m.disc(0,2.19,0,.155,.046,light,lights,23);
      m.hoop(0,2.241,0,.238,.009,gold,metal,'y',20);
      m.disc(0,2.53,0,.046,.083,walnut,wood,15)
    })
 }
 function partition(m,x,y,z,w,h,t,pass=false){
   const [deep,pale,trim]=palette[t],step=.172;
   const n=Math.max(3,Math.floor(w/step)),inc=w/n;
   for(const d of [-1,1]){
      m.panel(x+d*(w-.073)/2,y+h/2,z,.075,h,.212,trim,wood);
      m.panel(x,y+(d===1?h-.041:.047),z,w,.089,.198,trim,wood);
      m.panel(x,y+(d===1?h-.091:.098),z,w-.12,.017,.204,brass,metal)
   }
   for(let i=1;i<n;i++){
      const u=(i-n/2)*inc;
      const a=.37+.4*sin(i*.41+t);
      const lw=i%4===0?.036:.029;
      m.panel(x+u,y+h/2,z,lw,h-.146,.137,i%5===0?gold:walnut,i%5===0?metal:wood,0,[0,a,0])
   }
   if(!pass)m.panel(x,y+h*.24,z,w-.13,h*.41,.043,deep,mat)
 }

 function slattedDoor(m,x,y,z,w,h,k=0){
    const hue=palette[k][2];
    m.panel(x,y+h/2,z,w,h,.09,hue,wood);
    for(let j=0;j<8;j++)m.panel(x+w*((j+.5)/8-.5),y+h/2,z+.057,w/18,h-.09,.024,dye(hue,.83),wood);
    m.panel(x+w*.391,y+h*.59,z+.116,.039,.273,.06,brass,metal,.013)
 }
 // An enamel automaton, built at cabinet scale. Its three moving parts
 // unfold only after the lid clears them. All rooms share the metalwork.
 const keepsakes=[],evenings=new Map();
 const dedication=[
    '第一阵风吹来时，刚好够两张帆。','我把靠窗的位子留给了你。',
    '今天的最后一班小船，等我们一起上。','海水没有带走沙上的两个名字。',
    '沿着那串灯走，我在尽头等你。','等雨停了，还去同一个码头吧。',
    '我想把这片晚霞，夹进你的书里。','那颗亮得最晚的星，归你。',
    '两个人同时许愿，海面就亮了。','下次来，记得带那顶草帽。',
    '在等你的这会儿，潮水刚好涨满。','把这盏灯带上，慢慢往回走。',
    '天快亮了，分你一半海风。','云下的那艘船，朝我们开过来。',
    '街灯一盏一盏亮了，我们再走一站。','以后想起今天，就把这片海再打开。'
 ];
 const paletteSky=[
   ['日出之前','#213451','#655882','#ffb68c','#fff5c7'],
   ['晴午','#0b5465','#45979b','#c3d9c1','#fff1d0'],
   ['玫瑰晚潮','#472f53','#b35859','#f8ad72','#fff0b6'],
   ['星夜','#072032','#183e60','#437484','#ffe7b8']
 ];
 function enamel(k){
   if(evenings.has(k))return evenings.get(k);
   const tex=R8.canvasTexture(864,512,(c,w,h)=>{
      const [,a,b,d,e]=paletteSky[k],u=593,v=[304,135,278,160][k];
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,a);g.addColorStop(.49,b);g.addColorStop(.727,d);g.addColorStop(1,b);
      c.fillStyle=g;c.fillRect(0,0,w,h);
      const shine=c.createRadialGradient(u,v,33,u,v,199);
      shine.addColorStop(0,e+'77');shine.addColorStop(1,e+'00');
      c.fillStyle=shine;c.fillRect(u-200,v-200,400,400);
      c.beginPath();c.arc(u,v,k===1?39:57,0,2*PI);c.fillStyle=e;c.fill();
      c.lineWidth=2.5;c.strokeStyle=e;
      if(k===3||k===0){
         c.fillStyle='#fff4cc';
         for(let i=0;i<87;i++){
            const x=R8.hash(17,i)*w,y=R8.hash(19,i)*244;
            const f=(i%8===1?6:2.3);
            c.globalAlpha=.4+.55*R8.hash(103,i);
            c.fillRect(x-f,y-1,2*f,2);c.fillRect(x-.95,y-f,1.9,2*f)
         }
         c.globalAlpha=1
      }
      // Gold-leaf coastline. Tide lines follow each headland independently.
      for(let i=0;i<4;i++){
         c.beginPath();
         for(let x=-5;x<=w+5;x+=4){
            const r=273+i*38+60*sin(x/154-i*.8)-36*sin(x/55+i)+.013*x;
            c.lineTo(x,r+9*sin(x*.032-.543*i)+4*sin(x*.15+i))
         }
         c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fillStyle=[b,'#336269','#173f49','#092e38'][i];c.fill();
         c.globalAlpha=.58;c.stroke();c.globalAlpha=1
      }
      c.lineWidth=3;
      for(let i=0;i<6;i++){
         const x=438+22*i,y=200-34*Math.sin(.613*i);
         c.beginPath();c.moveTo(x-9,y-6);c.quadraticCurveTo(x,y-5,x,y+3);c.quadraticCurveTo(x+4,y-6,x+11,y-4);c.stroke()
      }
      c.fillStyle=e;c.font='600 38px "Songti SC","Noto Serif CJK SC",serif';
      c.fillText('给你留一盏灯',51,86);c.font='22px Georgia';c.fillText('THE LIGHT WE LEAVE ON',55,125);
      c.strokeStyle='#e2bd78';c.lineWidth=4;c.strokeRect(13,13,w-26,h-26);
   },'湾心 · 微缩岛影 '+k);
   const material=new T.MeshBasicMaterial({map:tex,toneMapped:false});
   evenings.set(k,material);return material
 }
 function enamelBox(b,t){
   const colour=palette[t][0],box=group('湾心 · 螺钿海匣',b.parent,-.013,.8243,.048);
   const m=model(box,false);
   rounded(m,0,0,0,.316,.009,.185,.016,brass,metal);
   rounded(m,0,.009,0,.336,.022,.201,.022,colour,mat);
   rounded(m,0,.029,0,.34,.003,.204,.022,gold,metal);
   rounded(m,0,.032,0,.334,.019,.196,.02,colour,mat);
   rounded(m,0,.051,0,.325,.0025,.187,.017,brass,metal);
   rounded(m,0,.0535,0,.312,.001,.179,.013,0x1a5964,mat);
   for(const s of [-1,1]){
      m.panel(0,.067,s*.095,.323,.032,.009,colour,mat);
      m.panel(s*.162,.067,0,.01,.032,.196,colour,mat);
      m.panel(0,.0828,s*.095,.325,.0019,.01,gold,metal);
      m.panel(s*.162,.0828,0,.01,.0019,.197,gold,metal);
      m.pole([s*.133,.085,-.096],[s*.084,.085,-.096],.005,gold,metal,10);
      m.pole([s*.111,.022,.0995],[s*.111,.068,.0995],.0015,brass,metal,6)
   }
   m.panel(0,.066,.102,.04,.021,.006,brass,metal,.002);
   poolShade(m,0,.0004,0,.456,.283,.24);
   m.bulb(0,.066,.106,.005,.005,.004,paper,mat);
   const top=group('匣盖',box,0,.084,-.096);
   const l=model(top,false);
   rounded(l,0,0,.096,.337,.003,.201,.018,gold,metal);
   rounded(l,0,.003,.096,.335,.016,.2,.018,colour,mat);
   rounded(l,0,.019,.096,.322,.002,.187,.016,brass,metal);
   rounded(l,0,.021,.096,.315,.001,.18,.011,0x1d4140,mat);
   for(const r of [.044,.048,.071])l.hoop(0,.022,.096,r,.0008,gold,metal,'y',36);
   for(let j=0;j<24;j++){
       const a=j*PI/12,v=j%3?.061:.054;
       l.pole([sin(a)*v,.022,.096+cos(a)*v],[sin(a)*.067,.022,.096+cos(a)*.067],.0008,paper,mat,5)
   }
   // Two berries in the compass. Their stems form the mark between them.
   l.bulb(-.016,.023,.098,.015,.004,.019,0xc55944,mat,[0,-.29,0]);
   l.bulb(.017,.023,.094,.017,.004,.017,0x6685b5,mat);
   for(const s of [-1,1]){
      l.pipe([[s*.016,.025,.086],[s*.009,.025,.075],[0,.025,.069]],.0015,gold,metal,5,6);
      l.bulb(s*.048,.022,.097,.004,.002,.004,paper,mat)
   }
   l.panel(0,.006,.197,.038,.012,.006,brass,metal,.002);l.end();
   const panel=R8.draw(top,new T.PlaneGeometry(.313,.183),enamel(3),'岛影',false);
   panel.position.set(0,-.0007,.096);panel.rotation.x=PI/2;
   // Two blue enamel currents circle a pivot with gold pins.
   for(const radius of [.037,.061,.07]){
      m.hoop(.041,.0549,.002,radius,.0009,radius<.05?0x94cab9:0x73a7a1,mat,'y',38)
   }
   for(let i=0;i<12;i++){
      const x=-.14+R8.hash(114,i)*.04,z=.018+.058*R8.hash(i,41);
      m.bulb(x,.055,z,.008,.003,.005,brass,metal)
   }
   poolShade(m,-.109,.055,-.053,.093,.084,.33);
   const tower=group('灯台',box,-.109,.056,-.053),a=model(tower,false);
   lathe(a,0,0,0,[[.019,0],[.019,.006],[.014,.008],[.009,.07],[.014,.074],[.014,.078],[0,.078]],paper,mat,17);
   for(let i=0;i<3;i++)a.disc(0,.016+i*.022,0,.0142-i*.0018,.007,0x9e3c2b,mat,16);
   a.disc(0,.077,0,.017,.004,brass,metal,18);
   for(let j=0;j<6;j++)a.pole([.011*sin(j*PI/3),.078,.011*cos(j*PI/3)],[.011*sin(j*PI/3),.096,.011*cos(j*PI/3)],.0011,brass,metal,6);
   a.disc(0,.087,0,.009,.018,0xffd58a,lights,16);
   lathe(a,0,.096,0,[[.016,0],[.016,.003],[.002,.012],[.002,.019],[0,.019]],0xb44e39,metal,16);
   a.end();tower.rotation.z=-PI/2;
   const beam=group('灯头',tower,0,.087,0),lamp=model(beam,false);
   lamp.bulb(0,0,.011,.004,.004,.002,0xfffcdf,lights);lamp.end();
   for(let j=0;j<2;j++){
      const boat=group('船'+j,box,.041,.0555,.002),hull=model(boat,false);
      const x=j?.061:.037,z=0,c=j?0x5089c3:0xce553a;
      lathe(hull,x,0,z,[[.006,0],[.008,.004],[.009,.009],[.007,.009],[.006,.005],[0,.005]],c,mat,16,1,2.1);
      poolShade(hull,x,-.0003,z,.026,.051,.33);
      hull.pole([x,.002,z],[x,.019,z],.001,gold,metal,6);
      hull.end();
      const mast=group('折帆',boat,x,.013,z),mastModel=model(mast,false);
      mastModel.pole([0,-.005,0],[0,.028,0],.0011,brass,metal,7);
      for(let v of [-1,1]){
          const f=v<0?.79:1,p=(u,r)=>[.003*sin(u*PI),r,.016*v*u*f],A=p(.061,.022*f),B=p(.934,.001),C=p(.071,.001),D=p(.434,.014*f);
          mastModel.face(A,D,B,C,v<0?c:paper,mat)
      }
      mastModel.end();mast.rotation.x=PI*.5
   }
   m.end()
 }
 function registerGift(r,desk,loc,inside){
   const chest=desk.getObjectByName('湾心 · 螺钿海匣');
   const lid=chest.getObjectByName('匣盖'),back=lid.getObjectByName('岛影'),beacon=chest.getObjectByName('灯台');
   const lantern=beacon.getObjectByName('灯头'),boats=[0,1].map(j=>chest.getObjectByName('船'+j));
   const rigs=boats.map(o=>o.getObjectByName('折帆'));
   const title=r.code+' · 西廊 · 螺钿海匣';
   const reset=()=>{
      back.visible=beacon.visible=boats[0].visible=boats[1].visible=false;
      lid.rotation.x=0;beacon.rotation.z=-PI/2;lantern.rotation.y=0;
      rigs.forEach((rig,j)=>{rig.rotation.x=PI/2;boats[j].rotation.y=j?-.46:2.471});
      back.material=enamel(3)
   };
   reset();
   const visit=()=>{
      if(!inside())return;
      const s={kind:'rest9',title:'给你留一盏灯 · '+r.code,exit:{...P},wholeFrame:true};
      let image=state.night>.46?3:2,zoom=0,base=0;
      const eye=new V(),aim=new V(),yours=dedication[r.n-1];
      const sign=()=>Trips.status(paletteSky[image][0]+'　·　'+yours,'轻拖环顾　·　换一片天色，再给两个人留张照片');
      const change=()=>{back.material=enamel(image);sign()};
      const frame=()=>{
         const t=s.t-base,u=(a,b)=>{const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k)};
         back.visible=beacon.visible=boats[0].visible=boats[1].visible=t>.16;
         lid.rotation.x=-1.784*u(.16,1.821);
         beacon.rotation.z=-PI/2*(1-u(1.61,2.768));
         lantern.rotation.y=2.67*t;
         for(let j=0;j<2;j++){
            rigs[j].rotation.x=PI*.5*(1-u(1.334+j*.127,2.202+j*.176));
            // The inner craft catches up to the outer one at the light.
            boats[j].rotation.y=(j?-.46:2.471)-Math.max(0,t-2.22)*(j?.316:.622)
         }
         s.pan=clamp(s.pan,-.59,.59);s.tilt=clamp(s.tilt,-.197,.308)
      };
      s.buttons=[['KeyQ','换天色',()=>{image=(image+1)%4;change()}],
         ['KeyR','再开一次',()=>{base=s.t;frame()}],['KeyC',()=>zoom?'全景':'看小船',()=>{zoom=1-zoom;s.pan=s.tilt=0;sign()}],
         ['Space','留影',()=>Trips.snapshot('灯塔来信 · '+r.code+' '+paletteSky[image][0]),'main'],
         ['KeyE','合起',()=>Trips.leave(true)]];
      s.enter=()=>{change();frame()};
      s.tick=()=>{if(!inside()){Trips.leave(true);return}frame()};
      s.free=reset;
      s.lens=()=>{
         const pitch=(zoom?.731:.519)+s.tilt,dist=zoom?.353:.627,angle=(zoom?-.41:.18)+s.pan;
         const lateral=zoom?-.024:0;
         const low=.051+.061*clamp((s.t-base)/1.685,0,1);
         aim.set(lateral,zoom?.088:low,zoom?-.017:-.02);
         eye.copy(aim);eye.x+=dist*cos(pitch)*sin(angle);eye.z+=dist*cos(pitch)*cos(angle);eye.y+=dist*sin(pitch);
         chest.localToWorld(eye);chest.localToWorld(aim);
         const fov=Math.max(zoom?32:36,360/PI*Math.atan((zoom?.124:.216)/(dist*Math.max(.37,cam.aspect))));
         Trips.gaze(eye,aim,Math.min(80,fov-(innerHeight>innerWidth?11:0)))
      };
      Trips.begin(s)
   };
   const a=action(...loc,title,visit,1.12,inside);a.weight=.927;
   const eye=chest.getWorldPosition(new V());
   seats.push({room:r.n,side:-1,stage:'休闲',title,loc,az:-PI/2,eye:eye.toArray()});
   keepsakes.push({n:r.n,chest,lid,beacon,back,rigs,boats,loc,title})
 }
 function cabinet(parent,x,y,z,a,t,option){
    return item(parent,'客房书龛'+t+'/'+option,x,y,z,a,m=>{
      const [deep,pale,trim]=palette[t];
      const w=2.32,bindings=[];
      m.panel(0,.103,0,w-.17,.204,.344,walnut,wood);
      m.panel(0,.446,0,w,.702,.49,trim,wood);
      for(const s of [-1,1]){
         slattedDoor(m,s*.836,.146,.255,.582,.633,t);
         m.panel(s*(w/2-.037),1.671,-.109,.074,1.871,.243,trim,wood);
         m.panel(s*1.075,1.653,.016,.012,1.862,.01,brass,metal)
      }
      m.panel(0,.79,0,w+.041,.068,.539,pale,mat,.023);
      for(const v of [.273,.561]){
         m.panel(0,v,.252,1.057,.252,.034,trim,wood);
         m.panel(0,v+.018,.293,.44,.018,.066,brass,metal,.006)
      }
      m.panel(0,1.709,-.219,w-.12,1.813,.062,deep,mat);
      m.panel(0,2.632,-.114,w,.052,.304,trim,wood);
      for(let i=0;i<3;i++){
         const base=1.39+.399*i;
         m.panel(0,base,-.092,w-.088,.041,.298,trim,wood);
         m.panel(0,base-.024,.006,w-.19,.016,.019,light,lights);
         let u=i===0?-.98:-.66;
         const colors=[0xd7b68c,0xebe2c8,0x697178,0xc38b6a,0xe0cfba,0x294752,0xf7f1dc,0xac6145];
         const end=i===2?.451:i===0?-.274:.434;
         for(let j=0;u<end;j++){
            const thick=.04+.053*R8.hash(j+t,i+177),h=.196+.116*R8.hash(j+31,i+31*t),d=.176+.062*R8.hash(i+31,t+j*66);
            u+=thick/2;
            const c=colors[(j+2*i+t)%8];
            m.panel(u,base+.023+h*.5,-.101,thick,h,d,c,mat);
            m.panel(u,base+.025+h,-.104,thick-.009,.004,d-.017,paper,canvas);
            bindings.push([u,base+.026,d*.5-.098,thick-.002,h-.006,(j+i*5+7*t+3*option)%16]);
            u+=thick/2+.005;
         }
         for(let k=0;k<3;k++){
            m.panel(.811,base+.042+k*.045,-.066,.341-k*.01,.041,.218,k===1?trim:pale,canvas);
            m.panel(.811,base+.042+k*.045,.045,.308,.022,.005,k===1?paper:deep,mat)
         }
      }
      bookFace(m.parent,bindings);
      if(option===0){
        lathe(m,.681,.819,.042,[[.05,0],[.096,.071],[.083,.153],[.056,.189],[0,.201]],deep,mat,22);
        m.pipe([[.721,1,.042],[.766,1.185,.048],[.876,1.248,.074]],.006,lagoon,mat,6,6);
        for(let i=0;i<3;i++)m.bulb(.804+i*.046,1.218+i*.023,.052,.05,.027,.031,paper,fabric,[0,0,i*.35]);
        pages(m,-.241,.824,.094,.421,.239,-.09,(t+1)%4)
      }else{
        // Glazed tea canister with a turned rim and a bamboo scoop.
        for(let i=-1;i<=1;i++){
           const x=-.538+i*.221,h=.266+i*.039;
           lathe(m,x,.824,0,[[0,0],[.082,0],[.085,h-.021],[.081,h],[.071,h],[.071,h-.013]],i?deep:lagoon,mat,18);
           m.disc(x,.829+h,0,.086,.018,brass,metal,18);
           m.disc(x,.856+h,0,.021,.039,walnut,wood,12)
        }
        cup(m,.337,.827,.083);cup(m,.654,.827,.04);
        if(option===1)enamelBox(m,t)
      }
    })
 }
 function telescope(parent,x,y,z){
    item(parent,'测景镜',x,y,z,Math.PI*.5,m=>{
       for(let i=0;i<3;i++){
         const a=i*TAU/3,u=cos(a),v=sin(a);
         m.pole([.378*u,.007,.378*v],[.095*u,1.158,.095*v],.024,walnut,wood,9);
         m.pole([.269*u,.454,.269*v],[0,.677,0],.009,brass,metal,8);
         m.disc(.376*u,.031,.376*v,.032,.053,ink,mat,10)
       }
       for(let [y,r,h,c] of [[1.153,.134,.071,brass],[1.284,.048,.23,trimGold],[1.38,.074,.047,ink]])m.disc(0,y,0,r,h,c,metal,24);
       const pt=k=>[0,1.46+k*.102,k];
       for(const [a,b,r,c] of [[-.464,-.28,.038,brass],[-.516,-.466,.048,ink],[-.285,.271,.082,walnut],[.187,.426,.119,brass],[.369,.45,.126,ink],[.405,.455,.107,0x347290]])
         m.pole(pt(a),pt(b),r,c,metal,24);
       for(let a of [-.237,.131,.251,.379])m.pole(pt(a),pt(a+.028),a<.18?.091:.123,gold,metal,21);
       poolShade(m,0,.019,0,.972,.872,.19)
    })
 }
 const trimGold=0xcda864;
 // A pair of belted, self-lined robes, two genuine try-on samples and
 // the luggage drawers use the same 790 mm clearance above the cabinet.
 const outfits=['breeze','orchid','grove'];
 function textileRobe(m,u,c,border){
   const A=(a,y,r,d)=>[u+sin(a)*r,y,-5.623+cos(a)*d+.011*sin(9*a+y*.76)];
   const ring=(y,r,d)=>a=>A(a*TAU/26,y,r,d);
   const cuts=[[.993,.277,.146],[1.038,.274,.144],[1.231,.268,.14],[1.827,.231,.122],[1.923,.23,.128],
      [2.112,.238,.144],[2.393,.253,.112],[2.514,.116,.073],[2.557,.094,.067]];
   for(let j=1;j<cuts.length;j++){
     const a=ring(...cuts[j-1]),b=ring(...cuts[j]);
     for(let k=0;k<26;k++)m.face(a(k),a(k+1),b(k+1),b(k),j===1||j===4?border:c,canvas)
   }
   const f=(x,y,z)=>[u+x,y,-5.623+z];
   m.pipe([f(0,2.539,0),f(0,2.701,0),f(-.039,2.752,0),f(0,2.826,0),f(.043,2.794,0)],.009,gold,metal,6,14);
   for(let k of [-1,1]){
      m.pole(f(0,2.498,0),f(k*.266,2.373,.005),.018,ash,wood);
      m.panel(u+k*.298,2.051,-5.616,.156,.742,.24,c,fabric,.069,[.081,0,k*.184]);
      m.panel(u+k*.357,1.73,-5.647,.168,.044,.25,border,fabric,.016,[.081,0,k*.184]);
      const edge=[f(k*.077,2.551,.038),f(k*.124,2.421,.109),f(k*.067,2.223,.153),f(-k*.053,2.035,.162),f(-k*.134,1.927,.116)];
      m.pipe(edge,.024,c,fabric,8,16);
      m.pipe(edge.map(p=>[p[0]+.012*k,p[1],p[2]+.019]),.008,border,canvas,6,17);
      m.pipe([f(.017,1.869,.14),f(k*.072,1.832,.165),f(k*.058,1.655,.176),f(k*.106,1.52+.053*k,.169)],.017,border,canvas,7,12)
   }
   m.bulb(u,1.88,-5.465,.055,.036,.027,border,canvas)
 }
 function wardrobe(m,r,i){
    const tone=i%4,keys=[outfits[i%3],outfits[(i+1)%3]];
    const [deep,pale,trim]=palette[tone];
    const x=-6.315;
    item(m.parent,'更衣廊 · '+tone,x,0,0,0,d=>{
       for(let k of [-1,1])textileRobe(d,-2.984+k*.433,k<0?paper:pale,k<0?deep:trim);
       for(let j=0;j<=4;j++){
          const u=-3.974+1.984*j;
          panel(d,u,1.905,-5.674,.056,2.994,.481,walnut,wood);
          panel(d,u+.016,1.936,-5.419,.014,2.602,.017,brass,metal)
       }
       for(let j=0;j<4;j++){
          const u=-2.984+j*1.984;
          panel(d,u,2.938,-5.671,1.949,.041,.433,trim,wood);
          panel(d,u,2.913,-5.46,1.876,.012,.018,light,lights);
          if(j!==0)for(let k=0;k<2;k++){
            const hue=[deep,pale,ash][(j+k)%3];
            panel(d,u+(k-.5)*.77,3.075,-5.679,.712,.224,.329,hue,canvas,0,.027);
            panel(d,u+(k-.5)*.77,3.091,-5.509,.143,.058,.012,brass,metal)
          }
       }
       for(let j=2;j<4;j++){
         const u=-2.966+1.984*j;
         panel(d,u-.317,.953,-5.661,.716,.378,.41,j===2?walnut:trim,canvas,0,.034);
         panel(d,u-.317,1.14,-5.67,.743,.036,.436,paper,fabric,0,.016);
         for(let k of [-1,1])panel(d,u-.317+.198*k,.967,-5.664,.049,.405,.437,brass,metal);
         panel(d,u-.317,.951,-5.449,.216,.076,.018,deep,metal)
       }
       const bag=-.968;
       for(let k of [-1,1]){
          const u=bag+k*.544;
          panel(d,u,1.362,-5.662,.519,.386,.294,deep,canvas,0,.059);
          panel(d,u,1.455,-5.501,.436,.131,.042,walnut,wood,0,.017);
          panel(d,u,1.388,-5.475,.049,.079,.023,brass,metal,0,.008);
          d.pipe([[u-.111,1.527,-5.616],[u-.106,1.637,-5.63],[u+.107,1.637,-5.63],[u+.114,1.527,-5.616]],.014,walnut,wood,7)
       }
       panel(d,bag,1.127,-5.651,1.832,.083,.451,trim,wood);
       panel(d,bag,.799,-5.413,1.878,.042,.108,brass,metal);
       // Soft bench, inset luggage shelf and a pair of slippers.
       rounded(d,-1.86,.096,-3.285,2.874,.265,.824,.281,walnut,wood,5);
       rounded(d,-1.86,.363,-3.285,2.902,.166,.839,.293,pale,canvas,7);
       for(let n=0;n<17;n++)panel(d,-3.01+n*.072,.534,-3.284,.029,.01,.724,deep,canvas);
       for(let k of [-1,1]){
           const u=-1.319+.113*k;
           rounded(d,u,.532,-3.281,.181,.035,.358,.08,0xddc692,mat);
           d.panel(u,.601,-3.324,.185,.113,.146,paper,fabric,.055);
           d.panel(u,.639,-3.305,.184,.035,.018,deep,canvas)
       }
       poolShade(d,-1.86,.032,-3.285,3.971,1.462,.361)
    });
    for(let j=0;j<2;j++){
       const key=keys[j];
       item(m.parent,'衣架 · '+key,x+.996+1.982*j,1.682,-5.629,0,d=>Garment10.make(d,key,true))
    }
    fixed(X+x-1.86,r.y,Z-3.285,2.91,.591,.846,0,'bayFurnishing');
    const open=()=>stays(r)&&roomHere()===r;
    action(X-3.873,r.y,Z-4.292,'更衣廊 · 试穿度假衫',()=>{
       if(!open())return;
       Outfit9.fitting(keys[0],()=>{})
    },1.58,open)
 }
 function suite(m,r,i){
    const g=m.parent,y=r.y;
    wardrobe(m,r,i);
    // The photograph on each floor traces a different place on the island.
    // Clone just these faces; all 16 guest rooms share their base furniture.
    let book=0;
    g.traverse(o=>{
       if(o.userData.artwork103!=null){
          const id=6+(i+book*7)%16;book++;
          Art103.assign(o,id)
       }
    });
    const each=(side)=>{
       const view=side===1,wide=r.W*.5-r.inset+r.shift*side-.49;
       const wall=11.786,available=wide-wall,mid=.5*(wall+wide),t=(Math.floor(i/4)+2*(i%2)+(view?0:1))%4;
       const [deep,pale,trim,accent]=palette[t];
       const base=side*mid,corner=Math.min(wide-.741,13.37+.475*(wide-13.754));
       const roomSide=view?'东窗':'西廊',stage=view?'观景':'休闲';
       const inner=()=>stays(r)&&roomHere()===r;
       const solid=(u,v,w,h,d,a=0)=>fixed(X+side*u,y,Z+v,w,h,d,a,'bayFurnishing');
       const register=(u,v,label,eye,az,fov=63,book=null)=>{
          const loc=[X+side*u,y,Z+v];
          const title=r.code+' · '+roomSide+label;
          const lens=/望远镜/.test(label);
          const probe=()=>book?openFolio(r,book):lens?useScope(r,eye[0]+X,y+eye[1],eye[2]+Z):sit(title,eye[0]+X,y+eye[1],eye[2]+Z,az,-.076,fov);
          const a=action(...loc,title,probe,1.6,inner);
          a.weight=.888;
          seats.push({room:r.n,side,stage,title,loc,az,eye:[eye[0]+X,eye[1]+y,eye[2]+Z]})
       };
       // The soffit is a recessed acoustic ceiling, below the structural deck.
       // Timber floor border and woven inset stop at the existing glass track.
       const L=13.84,boards=Math.ceil(available/.237);
       for(let u=0;u<boards;u++){
          const px=side*(wall+(u+.5)*available/boards),face=available/boards-.003;
          const shift=.998*sin(u*2.412+.31*i);
          for(const [v,d] of [[-3.46+.5*shift,6.92+shift],[3.46+.5*shift,6.92-shift]]){
             panel(m,px,.0066,v,face,.013,d-.003,dye(view?0xbf9d79:0xa57a5a,.832+.173*R8.hash(u,61+i)),wood)
          }
       }
       panel(m,base,4.051,0,available-.013,.092,L,pale,shell);
       for(const u of [wall+.068,wide-.089]){
          panel(m,side*u,3.973,0,.111,.096,L,trim,wood);
          panel(m,side*u,3.921,0,.03,.015,L-.1,light,lights)
       }
       for(let k=-2;k<3;k++){
         const v=k*2.692;
         panel(m,base,3.95,v,available,.121,.09,trim,wood);
         for(const d of [-1,1])m.disc(side*(mid+d*available*.292),3.881,v,.059,.015,0xfff2c4,lights,12)
       }
       // The internal return behind the reading nook is clad in walnut.
       // The edge of the guest window is left clear on both sides.
       const finishAt=view?-.221:-1.267,faceDepth=7.073+finishAt;
       panel(m,side*(wall+.011),1.697,-7.073+faceDepth/2,.093,3.394,faceDepth,view?0xc7d4c5:0x9b7553,view?canvas:wood);
       panel(m,side*(wall+.075),.079,-7.073+faceDepth/2,.046,.158,faceDepth,brass,metal);
       for(let j=0;j<10;j++){
          panel(m,side*(wall+.084),1.747,-6.89+j*.161,.056,3.302,.046,trim,wood)
       }
       const printX=side*(wall+.089),artId=view?6+(i+3)%16:6+(i+9)%16;
       portrait(m,printX,1.821,-3.59,view?2.61:2.267,side*PI/2,artId);
       panel(m,side*(wall+.269),2.831,-3.59,.091,.052,1.73,brass,metal);
       panel(m,side*(wall+.269),2.796,-3.59,.068,.025,1.58,light,lights);
       for(let v of [-4.21,-2.97])panel(m,side*(wall+.184),2.824,v,.19,.031,.027,brass,metal);
       // Keep at least 1.42 m clear between the return wall and the screen.
       const edge=wall+1.64,stop=wide-.264;
       panel(m,base,2.001,-7.031,available-.036,3.972,.062,view?0xd7d2c3:pale,canvas);
       panel(m,base,.12,-6.981,available-.036,.207,.058,walnut,wood);
       panel(m,base,3.79,-6.92,available-.038,.116,.243,trim,wood);
       panel(m,base,3.719,-6.872,available-.058,.024,.052,light,lights);
       hanging(g,base,2.096,-6.99,(i+(view?0:2))%4,side);
       solid(mid,-6.724,2.701,.949,.527);
       const screenZ=-2.042-.261*((i+(view?1:0))%4);
       if(stop>edge+.83){
          const height=view?2.115:2.653;
          partition(m,side*(stop+edge)*.5,.014,screenZ,stop-edge,height,t,view);
          solid((stop+edge)*.5,screenZ,stop-edge,height+.014,.216);
          screens.push({floor:r.n,side,from:edge,to:stop,z:screenZ})
       }
       // Carved writing alcove or minibar on the opaque part of the wall.
       const xSide=wide-.363;
       const desk=cabinet(g,side*xSide,.016,-4.396,-side*PI/2,t,view?0:1);
       solid(xSide,-4.396,.613,2.714,2.347);
       if(!view)registerGift(r,desk,[X-xSide+1.32,y,Z-5.907],inner);
       if(available>5.45){
          const benchX=wide-1.294,benchZ=-4.64;
          rounded(m,side*benchX,.024,benchZ,.74,.34,1.312,.138,trim,wood,4);
          rounded(m,side*benchX,.365,benchZ,.758,.128,1.328,.152,accent,fabric,4);
          solid(benchX,benchZ,.771,.501,1.336);
          const book=view?desk.getObjectByName('湾心指南 · 展页'):null;
          register(benchX-.856,benchZ,view?' · 翻阅岛志':' · 茶席小坐',[side*benchX,1.235,benchZ],side*PI/2,58,book)
       }else if(view){
          register(wide-1.475,-4.571,' · 翻阅岛志',[xSide,1.124,-4.637],PI/2,57,desk.getObjectByName('湾心指南 · 展页'))
       }
       const vA=.104+((i+1)%4)*.178,vB=3.674+(i%3)*.201;
       const xPos=side*corner;
       const wR=available-.562;
       rounded(m,base,.015,2.53,wR,.013,6.593,.326,view?dye(accent,.941):dye(pale,.792),fabric,6);
       weave(g,base,2.53,wR,t,view);
       if(view){
          const θ=PI/2+.233*(i%3-1);
          chair(g,xPos,.03,vA,θ,t,false);
          solid(corner,vA,1.124,1.038,1.117);
          const bookStand=Math.min(wide-.911,corner+.436);
          table(g,bookStand,.031,vA+1.322,t,i%4);
          solid(bookStand,vA+1.322,.829,.571,.829);
          const eyeZ=vA-.001;
          register(corner-.883,vA,' · 望海',[xPos,1.253,eyeZ],PI-θ,59);
          const spy=corner+.12;
          telescope(g,spy,.029,vB);
          solid(spy,vB,.736,1.614,.697);
          register(spy-.77,vB,' · 望远镜',[spy+.55,1.55,vB],PI/2,27);
          if(available>5.61){
             chair(g,wide-1.251,.031,1.243,-PI/2+.322,t,true);
             solid(wide-1.251,1.243,1.138,1.037,1.122)
          }
       }else{
          const firstX=corner,θ=1.126*PI;
          chair(g,-firstX,.029,vB,θ,t);
          solid(firstX,vB,1.152,1.087,1.163);
          chair(g,-firstX,.026,vA,-.236,t,true);
          solid(firstX,vA,1.151,1.086,1.16);
          const between=.5*(vB+vA),tx=-firstX+.049;
          table(g,tx,.03,between,t,(i+1)%4);
          solid(firstX-.049,between,.841,.642,.829);
          register(firstX-.868,vA,[' · 午茶',' · 读书',' · 对坐',' · 休憩'][i%4],[-firstX,1.257,vA],PI+.221);
          register(firstX-.919,vB,' · 双人茶叙',[-firstX,1.256,vB],-.317);
          if(available>5.65){
             const s=wide-1.13;
             const z=1.624;
             const tint=t%2?0xe3ceae:0xadbbbb;
             rounded(m,-s,.03,z,.841,.272,2.473,.247,walnut,wood,4);
             rounded(m,-s,.313,z,.883,.204,2.512,.226,tint,fabric,6);
             for(let k of [-1,1])m.panel(-s,.68,z+.982*k,.859,.363,.201,deep,fabric,.091);
             solid(s,z,.986,.889,2.588)
          }
       }
       pendant(g,side*Math.min(wide-.768,corner+.15),0,view?1.648:2.06,4.008,t);
       // Inner rail and curtains are distinct from the facade. This shade
       // stays inside the glazing, including at the narrow top-floor bays.

       panel(m,side*(wide-.19),3.389,2.78,.124,.125,5.787,trim,wood);
       softTrack(g,r,side,t,wide);
       wings.push({code:r.code,n:r.n,side,stage,edge:wide,t,span:available,cornerX:corner})
    };
    each(1);each(-1)
 }
 function landing(m,x,y,z,h,n,k){
    const t=Math.max(0,Math.min(3,Math.floor((n-2)/4)));
    const [blue,ivory,c]=palette[t];
    for(const s of [-1,1]){
       for(let j=0;j<5;j++){
          const u=x+s*(1.64+j*.092);
          panel(m,u,y+h*.5,z+.539,.042,h-.2,.086,j===0?brass:c,j===0?metal:wood)
       }
       m.panel(x+s*1.191,y+1.537,z+.59,.119,3.074,.131,brass,metal);
       m.panel(x+s*.936,y+1.471,z+.611,.009,2.96,.012,gold,metal)
    }
    for(let j=0;j<4;j++)m.panel(x,y+.008,z+.699+j*.047,2.256,.016,.032,j%2?gold:ink,metal);
    m.panel(x,y+3.891,z+.815,2.548,.066,.728,c,wood);
    m.panel(x,y+3.852,z+1.113,2.241,.031,.072,light,lights);
    for(let j=0;j<2;j++){
       const u=x+1.389;
       m.pole([u,y+1.29+.16*j,z+.634],[u,y+1.29+.16*j,z+.671],.054,brass,metal,18);
       const d=j===1?1:-1;
       for(const s of [-1,1])m.pole([u+.034*s,y+1.29+.16*j-.021*d,z+.677],[u,y+1.29+.16*j+.019*d,z+.677],.008,paper,lights,6)
    }
    if(k<0)return;
    if(n>1&&n<18){
       // One softly bounded landing per storey, plus a floor-to-door marker.
       panel(m,X,y+.004,Z-9.172,20.18,.009,2.03,blue,canvas);
       for(let d of [-1,1]){
          panel(m,X,y+.011,Z-9.172+d*.883,20.117,.003,.024,ivory,fabric);
          panel(m,X,y+.011,Z-9.172+d*.823,20.117,.003,.011,gold,mat);
          for(let j=0;j<17;j++){
             panel(m,X+d*(.89+j*.507),y+.012,Z-9.172,.073,.0018,.125,j%4===0?ivory:c,canvas,PI/4)
          }
          // Outer returns face away from the room and stay flush with it.
          const x=X+d*7.012,wallZ=Z-7.431;
          panel(m,x,y+2.052,wallZ,11.725,4.075,.063,d<0?0xd9c8ae:0xcfcaba,d<0?wood:canvas);
          for(let j=0;j<=7;j++)panel(m,x+d*(j-3.5)*1.46,y+2.05,wallZ-.04,.024,4.016,.029,brass,metal);
          for(let j=0;j<11;j++)panel(m,X+d*(2.103+.092*j),y+2.03,wallZ-.069,.047,4.051,.082,c,wood);
          panel(m,x,y+.114,wallZ-.076,11.783,.226,.083,walnut,wood);
          panel(m,x,y+.221,wallZ-.118,11.782,.014,.015,gold,metal);
          panel(m,x,y+3.631,wallZ-.16,11.767,.144,.303,c,wood);
          panel(m,x,y+3.544,wallZ-.289,11.621,.035,.036,light,lights);
          portrait(m,X+d*5.877,y+1.753,wallZ-.089,2.145,PI,6+(n+(d===1?8:1))%16);
          for(let j=0;j<2;j++){
             const sx=X+d*(6.704+j*2.41);
             m.disc(sx,y+h-.046,Z-9.257,.167,.092,c,wood,20);
             m.disc(sx,y+h-.094,Z-9.257,.135,.021,light,lights,20)
          }
       }
       panel(m,X,y+h-.052,Z-9.277,21.066,.097,3.532,ivory,shell);
       for(const s of [-1,1])panel(m,X+s*4.817,y+h-.119,Z-9.112,8.012,.081,.347,c,wood);
       sign(m,X,y+2.18,Z-12.075,(n+1)+' 层　·　'+['晨雾','流光','海角','薄暮'][t],'G U E S T   F L O O R',2.03,0);
       panel(m,X,y+2.004,Z-12.159,2.451,4.006,.096,blue,wood);
       fixed(X,y,Z-12.159,2.46,4,.143)
    }
 }
 function gallery(m,d,x,index){
    const h=Y2;
    panel(m,x,h+.147,Z,6.892,.294,.604,walnut,wood);
    for(const k of [-1,1]){
       const z=Z+.34*k;
       panel(m,x,h+.298,z,6.842,.024,.069,gold,metal);
       panel(m,x,h+4.102,Z+k*.699,4.683,.078,.17,brass,metal);
       for(let u of [-1.76,0,1.76]){
          panel(d,x+u,h+4.141,Z+k*.449,.038,.031,.48,ink,metal);
          panel(d,x+u,h+4.166,z,.084,.105,.111,brass,metal);
       }
       for(let j=0;j<8;j++){
          const u=x+(j-3.5)*.531;
          d.pole([u,h+4.107,Z+.703*k],[u,h+3.96,Z+.691*k],.043,brass,metal,9)
       }
       for(let u of [-2.868,2.868])panel(d,x+u,h+2.03,Z+.251*k,.069,3.389,.127,cork,wood)
    }
    m.panel(x,h+.002,Z+2.588,6.997,.004,.048,brass,metal);

    for(let k=0;k<9;k++){
       const a=(k-4)*.834;
       m.panel(x+a,h+4.78,Z,.047,.081,4.303,ash,wood)
    }
    m.panel(x,h+4.818,Z,6.76,.12,.661,walnut,wood);
    for(const k of [-1,1])m.panel(x+2.692*k,h+4.576,Z,.093,.48,.12,brass,metal)
 }
 function luggage(parent,x,y,z){
   item(parent,'铜质行李架',x,y,z,0,m=>{
      for(let k of [-1,1])for(let j of [-1,1]){
        m.pole([k*.569,.102,j*.322-.048],[k*.569,.102,j*.322+.048],.103,ink,mat,16);
        m.panel(k*.569,.206,j*.322,.096,.128,.132,brass,metal);
      }
      rounded(m,0,.246,0,1.451,.109,.929,.156,trimGold,metal);
      rounded(m,0,.355,0,1.419,.048,.899,.142,lagoon,canvas);
      const p=(i,z)=>[.658*cos(i*PI/30),1.414+.459*sin(i*PI/30),z];
      for(let d of [-1,1]){
         for(let k of [-1,1])m.pole([k*.658,.317,.348*d],[k*.658,1.424,.348*d],.028,brass,metal);
         for(let i=0;i<30;i++)m.pole(p(i,.348*d),p(i+1,.348*d),.029,brass,metal,9)
      }
      for(let i of [3,15,27])m.pole(p(i,-.348),p(i,.348),.027,brass,metal);
      m.bulb(0,1.943,0,.067,.067,.067,gold,metal);
      for(const [x,y,w,h,d,c] of [[-.283,.407,.682,.811,.469,lagoon],[.32,.407,.453,.643,.514,copper],[.318,1.054,.48,.287,.48,ash]]){
         m.panel(x,y+h*.5,0,w,h,d,c,canvas,.042);
         for(let k of [-1,1])m.panel(x+w*.309*k,y+h*.5,.01,.057,h+.012,d+.016,walnut,wood,.012);
         m.pipe([[x-.102,y+h,0],[x-.092,y+h+.047,0],[x+.093,y+h+.046,0],[x+.105,y+h,0]],.012,ink,metal,8);
         m.panel(x,y+h*.667,d/2+.009,.124,.066,.021,brass,metal)
      }
      poolShade(m,0,.006,0,1.98,1.376,.33)
   })
 }
 function writingTray(m,x,y,z){
   panel(m,x,y+.018,z,.829,.031,.426,walnut,wood,0,.011);
   pages(m,x-.061,y+.037,z,.42,.267,.123);
   m.pole([x+.231,y+.057,z+.146],[x+.274,y+.057,z-.123],.009,brass,metal,9);
   m.disc(x-.315,y+.071,z,.032,.059,ink,mat,16)
 }
 // The directory behind reception uses the same surveyed shoreline,
 // footways and destinations as the world. Marks align at every scale.
 function directory(m,d){
   const x=-45,Y=4.204,z=-71.672;
   const map=R8.signTexture(1980,736,(c,W,H)=>{
     const ink='#123b43',cream='#f3e4be',gold='#e3bc7f',blue='#25616a';
     c.fillStyle=ink;c.fillRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';
     const stroke=(weight,color)=>{c.lineWidth=weight;c.strokeStyle=color;c.stroke()};
     const p=(x,z)=>[548+1.9*x,335+1.9*z];
     const trace=(path,close=false)=>{
       c.beginPath();for(const [x,z] of path)c.lineTo(...p(x,z));if(close)c.closePath()
     };
     c.save();
     c.beginPath();c.rect(19,18,1069,700);c.clip();
     c.fillStyle=blue;c.fillRect(19,18,1069,700);
     for(let j=-7;j<19;j++){
       c.beginPath();
       for(let i=-3;i<118;i++)c.lineTo(i*11,37*j+6*cos(i*.231+j*.228)+11*sin(i*.121+.294*j));
       stroke(2,'#40757a')
     }
     trace(data.shore,true);stroke(34,'#548e8a');stroke(13,'#a1c5af');
     c.fillStyle='#194e48';c.fill();stroke(3,cream);
     for(const a of data.routes){trace(a.pts);stroke(a.kind==='roof'?5:3,'#f8e5b79e')}
     for(const b of data.sites){
       const [u,v]=p(b.x,b.z);
       c.save();c.translate(u,v);c.rotate(-b.rotation*Math.PI/180);
       c.fillStyle=b.id==='K'?'#d77a51':'#a08b6c';
       c.fillRect(-b.w*.95,-b.d*.95,b.w*1.9,b.d*1.9);c.restore()
     }
     c.font='bold 24px "PingFang SC",sans-serif';c.textBaseline='middle';
     const mark=(u,v,dx,dz,name,here=false)=>{
        const [a,b]=p(u,v),q=a+dx,l=b+dz;
        c.beginPath();c.moveTo(a,b);c.lineTo(q,l);stroke(2,cream);c.fillStyle=here?'#e2885d':cream;
        c.beginPath();c.arc(a,b,here?12:6,0,Math.PI*2);c.fill();stroke(2,ink);
        c.textAlign=dx>0?'left':'right';c.lineWidth=6;c.strokeStyle='#184c4c';
        c.strokeText(name,q+(dx>0?7:-7),l);c.fillStyle=cream;c.fillText(name,q+(dx>0?7:-7),l)
     };
     mark(-45,-71,-54,-47,'湾心酒店',true);mark(11,-112,34,-43,'迎宾码头');
     mark(-1,-37,24,-42,'湾顶餐厅');mark(-71,-37,-46,11,'林间书房');
     mark(-90,21,-49,26,'草莓岬');mark(98,-31,48,35,'戏水会客厅');
     mark(57,15,39,39,'桨板船屋');mark(32,76,34,35,'浮岛茶吧');
     mark(-59,124,-56,32,'月澜湾');mark(-35,169,83,4,'水疗亭');
     mark(209,-39,-42,-65,'水上北舍');mark(218,48,-37,-14,'海上茶厅');mark(225,91,-49,38,'水上南舍');
     mark(235,4,23,39,'中舍');
     c.textAlign='center';c.fillStyle=cream;c.font='29px Georgia';c.fillText('N',73,61);
     c.beginPath();c.moveTo(73,86);c.lineTo(58,143);c.lineTo(73,121);c.lineTo(88,143);c.fill();
     c.restore();c.textAlign='left';c.textBaseline='alphabetic';
     c.fillStyle=gold;c.font='31px Georgia';c.fillText('T H E    C R E S C E N T      /      G U I D E',1161,99);
     c.fillStyle=cream;c.font='600 72px "Songti SC",serif';c.fillText('月牙湾   楼层导览',1156,195,739);
     const stops=[['20','风庭天台','水镜与日落'],['19','云端观景台','望山 · 茶座'],['03 – 18','客房层','凭房卡入内'],['02','湾心画廊','连桥至湾顶餐厅'],['01','礼宾大堂','咖啡与选品']];
     for(let j=0;j<stops.length;j++){
       const [no,title,note]=stops[j],b=308+j*87;
       c.fillStyle='#698c82';c.fillRect(1161,b-57,724,2);
       c.fillStyle=gold;c.font='41px Georgia';c.fillText(no,1162,b,132);
       c.fillStyle=cream;c.font='500 42px "PingFang SC",sans-serif';c.fillText(title,1337,b);
       c.font='30px "PingFang SC",sans-serif';c.fillText(note,1664,b,214)
     }
   },'湾心 · 岛岸导览');
   panel(m,x,Y,z,6.86,2.617,.117,walnut,wood);
   panel(m,x,Y,z-.071,6.764,2.526,.035,brass,metal);
   R8.printOn(d.parent,map,x,Y,z-.096,6.638,2.468,PI,true);
   for(const s of [-1,1]){
      for(let j=0;j<6;j++)panel(m,x+s*(3.556+.118*j),4.123,z-.057,.051,4.179,.126,ash,wood);
      panel(m,x,Y+s*1.342,z-.121,6.847,.053,.169,gold,metal);
      panel(m,x,Y+s*1.294,z-.159,6.56,.024,.041,light,lights)
   }
   const route=(title,note,id)=>[title,note,()=>navigateTo(id)];
   action(x,2,-73.571,'礼宾 · 月牙湾导览',()=>Trips.pick('湾心酒店 · 月牙湾导览','请选择一处目的地，沿金色指引步行前往。',[
     ['近看导览图','拖动画面查看楼层与步道',()=>sit('楼层与岸线',x,Y-.205,z-4.787,PI,.035,46),true],
     route('湾心画廊','乘电梯上二楼，背面是岛屿摄影展。','bayGallery'),
     route('湾顶餐厅','二楼空桥通向酒廊，一楼沿廊道可到餐厅。','P'),
     route('云端观景台','十九层有茶座和山脊导览。','bayView'),
     route('风庭天台','二十层屋顶的镜水花园。','bayRoof'),
     route('水上客舍','沿东岸木廊去三栋水屋。','E'),
     route('海上茶厅','茶席在东侧两栋水屋之间。','tea'),
     route('迎宾码头','沿餐厅北侧通廊前往。','L')
   ]),1.957,()=>P.z<-71.919)
 }
 function reception(m,d,cx){
    // A pearled relief bends around the nameplate. Both edges are
    // offset from the timber fins, with a concealed line of light.
    for(let k=0;k<23;k++){
       const yd=3.392+.126*k,span=2.519;
       for(const s of [-1,1]){
         const lo=1.965+.291*cos(.287*k)+.175*sin(.381*k);
         const start=k<5||k>14?.016:Math.max(1.986,lo);
         const pt=t=>[cx+s*(start+t*(span-start)),yd+.1*sin(2.64*t+.29*k),-71.293+.086*sin(.23*k+2.41*t)];
         let a=pt(0);
         for(let j=1;j<=8;j++){
           const b=pt(j/8);
           m.face(a,b,[b[0],b[1]+.036,b[2]+.029],[a[0],a[1]+.036,a[2]+.029],k%4?0x93754c:gold,metal);
           a=b
         }
       }
    }
    for(let j=-24;j<=24;j++){
       const x=cx+j*.162;
       panel(m,x,2.571,-68.597,.091,.697,.049,j%4===0?0x84583c:0xaf7853,wood)
    }
    for(let s of [-1,1]){
       const x=cx+s*1.874;
       panel(d,x,3.193,-69.328,.424,.032,.165,0x373536,metal);
       for(let u=-5;u<=5;u++)for(let v=0;v<3;v++)
          panel(d,x+u*.032,3.212,-69.358+v*.031,.028,.009,.024,0x89867a,mat);
       const frame=R8.signTexture(381,204,(c,W,H)=>{
         c.fillStyle='#172e36';c.fillRect(0,0,W,H);
         c.fillStyle='#dfbd8c';c.font='24px Georgia';c.fillText('C R E S C E N T   /   '+(s<0?'01':'02'),21,41);
         c.fillRect(21,57,322,2);c.fillStyle='#f8efde';c.font='500 52px "PingFang SC",sans-serif';c.fillText(s<0?'入住登记':'住客服务',25,131);
         c.font='23px Georgia';c.fillText(s<0?'CHECK IN':'GUEST SERVICE',25,178)
       },'礼宾台 · '+s);
       R8.printOn(d.parent,frame,x,3.316,-69.081,.424,.232,0);
       // Face towards the guest and place a branded card on the timber tray.
       panel(d,cx+s*2.244,3.169,-68.913,.226,.025,.156,walnut,wood);
       for(let i=0;i<4;i++)panel(d,cx+s*2.244,3.185+i*.004,-68.916+i*.004,.17,.003,.097,i===3?lagoon:paper,mat,0,.001);
       panel(d,cx+s*2.292,3.203,-68.91,.019,.002,.073,gold,metal)
    }
    directory(m,d)
 }
 function lobby(m,d){
    // Reception includes a signed guest ledger, bell, card readers, two
    // sides for arriving parties and an independent luggage service.
    const y=2,cx=-45;
    writingTray(d,cx,y+1.151,-68.977);
    reception(m,d,cx);
    for(const s of [-1,1]){
       const u=cx+s*2.756;
       d.disc(u,3.163,-68.943,.103,.031,ink,mat,24);
       lathe(d,u,3.176,-68.943,[[.093,0],[.094,.024],[.077,.068],[.036,.094],[0,.094]],gold,metal,28);
       d.disc(u,3.289,-68.943,.018,.044,brass,metal,12);
       // Wall-to-desk frame, with a narrow illuminated brass reveal.
       for(let i=0;i<4;i++){
          const x=cx+s*(4.379+i*.077);
          d.panel(x,4.298,-71.441,.064,4.549,.124,walnut,wood,0,[0,-.259*s,0])
       }
       fixed(cx+s*4.5,2,-71.442,.336,4.61,.204);
       // Each approach gets one sloped tabletop directory, at the original
       // marble pedestal, without spanning the accessible lane between them.
       const dx=cx+s*3.171;
       m.disc(dx,2.024,-66.11,.172,.048,brass,metal,20);
       lathe(m,dx,2.048,-66.11,[[.142,0],[.126,.021],[.065,.093],[.029,.213],[.022,.853],[.049,.89]],brass,metal,14);
       m.panel(dx,2.961,-66.11,.441,.042,.301,brass,metal,.014,[.463,0,0]);
       const way=R8.signTexture(532,324,(g,w,h)=>{
          g.fillStyle='#193c3c';g.fillRect(0,0,w,h);
          g.textAlign='center';g.fillStyle='#f8e1b7';g.font='31px Georgia';
          g.fillText(s<0?'C O N C I E R G E':'C H E C K   I N',w*.5,72);
          g.fillRect(53,101,w-106,2);
          g.font='600 64px "PingFang SC",sans-serif';
          g.fillText(s<0?'行李礼宾':'入住登记',w*.5,195);
          g.font='55px sans-serif';g.fillText(s<0?'←':'↑',w*.5,281)
       },s<0?'行李指引':'接待指引');
       R8.printOn(d.parent,way,dx,2.982,-66.099,.413,.262,0,false,.463-PI/2);
       fixed(dx,2,-66.11,.392,1.047,.287)
    }
    panel(m,cx,6.615,-71.43,10.656,.116,.442,brass,metal);
    panel(m,cx,6.549,-71.231,10.503,.024,.039,light,lights);
    const fx=X-13.354;
    luggage(d.parent,fx,2,-66.97);
    fixed(fx,2,-66.97,1.556,2.025,1.036);
    panel(m,fx,2.004,-66.963,2.876,.008,1.662,0x617976,canvas);
    action(fx,2,-65.77,'礼宾 · 寄存与取件',()=>Life9.service('luggage'),1.62);
    // A shallow bent screen frames the reading end of the lounge. It
    // stays behind the projection of the cross-arcade and clear of doors.
    partition(m,X-13.552,y,-70.342,5.656,3.169,0);
    fixed(X-13.552,y,-70.342,5.661,3.201,.215);
    panel(m,X-13.552,4.117,-70.156,3.351,1.941,.151,ink,mat);
    portrait(d,X-13.552,4.108,-70.011,2.986,0,5);
    panel(m,X-13.552,5.201,-70.342,5.991,.14,.471,cork,wood);
    sign(d,X-13.552,3.113,-70.173,'行李礼宾','B A G G A G E',1.657);
    for(let s of [-1,1]){
       const x=X+s*13.436;
       // Open shop end panels leave a longitudinal lane to each lift.
       const dividerX=x-s*3.381;
       for(let j=0;j<10;j++)panel(d,dividerX,3.761,-82.368+j*.217,.136,3.526,.067,ash,wood,s*.264);
       panel(m,dividerX,5.492,-81.387,.187,.133,2.327,brass,metal);
       fixed(dividerX,2,-81.387,.196,3.593,2.341);
       panel(m,x,6.427,-81.299,7.484,.125,3.684,walnut,wood);
       for(let j=0;j<14;j++)panel(d,x+(j-6.5)*.496,6.341,-81.32,.065,.112,3.688,ash,wood);
       panel(m,x,6.251,-79.673,7.037,.048,.062,light,lights);
       for(let j of [-1,1]){
          const f=x+j*2.882;
          for(const k of [-1,1])m.pole([f,6.366,-81.321+1.114*k],[f,8.157,-81.321+1.114*k],.023,brass,metal,8);
       }
    }
    const island=-32.58;
    for(let k=0;k<3;k++){
       const x=island+(k-1)*1.522;
       m.panel(x,5.974,-71.385,1.422,.048,.721,brass,metal);
       for(const d of [-1,1])m.pole([x+.574*d,5.991,-71.385],[x+.574*d,8.164,-71.385],.011,ink,metal,7);
       m.panel(x,5.939,-71.385,1.251,.035,.058,light,lights)
    }
    // Independent writing room on the gallery level, behind the west
    // pier. The public passage to the restaurant bridge is east of it.
    const a=X-13.04,z=Z+6.92;
    panel(m,a,Y2+.011,z,6.34,.016,4.925,0xb5a88f,canvas);
    cabinet(d.parent,a-2.452,Y2+.019,z,PI/2,1,0);
    fixed(a-2.452,Y2,z,.613,2.717,2.349);
    chair(d.parent,a+.83,Y2+.02,z+.098,-PI/2,3);
    fixed(a+.83,Y2,z+.098,1.127,1.074,1.11);
    panel(m,a-.253,Y2+.766,z,.976,.073,2.064,walnut,wood,0,.021);
    for(let j of [-1,1])for(let k of [-1,1])panel(m,a-.253+j*.394,Y2+.402,z+k*.884,.08,.747,.08,brass,metal);
    fixed(a-.253,Y2,z,.98,.808,2.061);
    writingTray(d,a-.29,Y2+.809,z);cup(d,a-.181,Y2+.801,z+.716);
    action(a+1.702,Y2,z+.916,'画廊 · 写明信片',()=>Life9.service('post'),1.443);
    partition(m,a+.324,Y2,z+2.019,4.037,2.463,2,true);
    fixed(a+.324,Y2,z+2.019,4.067,2.48,.215);
    pendant(d.parent,a-.3,Y2,z,4.96,3)
 }
 function garden(m,d){
    const y=sky;
    // The two lift boxes now land on a real service pier at 19F. The
    // previous column caps protruded exactly into the walking surface.
    for(const side of [-1,1]){
      const x=X+side*5;
      rounded(m,x,y,Z-12.122,4.27,5.607,1.31,.24,walnut,wood,4);
      fixed(x,y,Z-12.122,4.27,5.607,1.31);
      for(let i=0;i<9;i++)panel(d,x+(i-4)*.446,y+2.14,Z-12.798,.114,4.241,.18,ash,wood);
      panel(m,x,y+5.148,Z-11.515,4.636,.298,2.791,brass,metal);
      panel(m,x,y+4.979,Z-10.357,4.176,.041,.051,light,lights);
      const u=X+side*11.496,z=Z-10.218;
      chair(d.parent,u,y,z,side*.314,0,true);
      table(d.parent,u-side*1.139,y,z+.204,1,1);
      fixed(u,y,z,1.207,1.18,1.21);fixed(u-side*1.139,y,z+.204,.846,.672,.84);
      action(u,y,z+1.187,'云端 · 山景小坐',()=>sit('山景茶台',u,y+1.272,z+.084,PI-side*.314,-.118),1.673);
      const h=roof,x0=X+side*5.72;
      chair(d.parent,x0,h,Z-7.37,-side*.496,2,side<0);
      table(d.parent,x0-side*1.277,h,Z-7.154,0,side===1?0:3);
      fixed(x0,h,Z-7.37,1.183,1.127,1.172);
      fixed(x0-side*1.277,h,Z-7.154,.844,.608,.847);
      action(x0-side*.348,h,Z-6.393,'风庭 · 水镜边小坐',()=>sit('天台水镜',x0,h+1.253,Z-7.27,PI+side*.496,-.136),1.278)
    }
    // Uprights carry a pair of brass orientation plates facing the ridge.
    const y0=sky+1.076;
    for(let k of [-1,1])m.pole([X+k*1.042,sky,Z-12.43],[X+k*1.041,y0,Z-12.43],.028,brass,metal);
    m.panel(X,y0,Z-12.41,2.337,.065,.622,walnut,wood,.022,[.24,0,0]);
    fixed(X,sky,Z-12.41,2.347,1.166,.623);
    const pic=R8.signTexture(1152,284,(c,W,H)=>{
      c.fillStyle='#154850';c.fillRect(0,0,W,H);
      c.strokeStyle='#e8cc90';c.lineWidth=5;c.beginPath();
      for(let j=0;j<W;j++){
         const q=(j-W*.54)/177;
         c.lineTo(j,216-167*Math.exp(-q*q)*(1+.071*sin(j*.114))-.034*j-17*cos(j*.037))
      }
      c.stroke();c.fillStyle='#f1e0c8';c.font='600 41px "PingFang SC"';
      c.fillText('云瀑山   540 m',42,110);c.fillText('银涧双瀑',791,82)
    },'云瀑山 · 眺望图');
    R8.printOn(d.parent,pic,X,y0+.041,Z-12.414,2.276,.56,0,true,-1.331);
    action(X,y,Z-11.39,'云端 · 辨认山脊',()=>sit('云瀑山和银涧',X,y+1.68,Z-12.141,-.712,.152,52),1.36)
 }
 return {shell,lobby,portrait,landing,gallery,suite,garden,seats,artwork,wings,screens,parts,keepsakes}
}
