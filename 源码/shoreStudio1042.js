// 星湾里 · 手作、书房与汀畔餐厅。Dimensions in local metres. Furniture
// origins, physical partitions and activity positions use the same plan.
const ShoreStudio1042=(()=>{
 'use strict';
 const cache=new Map(),sections=[],rooms=[],actions=[],instances=[];
 const {plain,oak,brushed,travertine:stone,wool,softGlass:glass,luminous:led}=R8;
 const amber=0xb2804e,ivory=0xf1ddbd,pine=0x28595a,cork=0xb87549,
    plum=0x703d32,forest=0x1f4542,teak=0x86583c,clay=0xa25039,linen=0xe1ceb2,
    lacquer=0x323e3f,gold=0xc4975b,pearl=0xfff4dc,brass=0x95714a;
 const mat=R8.phong('星湾 · 木作、珐琅与布面',0xffffff,36,0x656054,{vertexColors:true});
 mat.userData.islandLight=true;
 mat.customProgramCacheKey=()=> 'bay-atelier1042-1';
 mat.onBeforeCompile=sh=>{
    sh.uniforms.loomNight=nightMix;
    sh.vertexShader='attribute float wax1042; varying float sheen1042; varying vec3 pebble1042;\n'+sh.vertexShader
       .replace('#include <begin_vertex>', '#include <begin_vertex>\n sheen1042=wax1042;pebble1042=position;');
    sh.fragmentShader='uniform float loomNight; varying float sheen1042; varying vec3 pebble1042;\n'+sh.fragmentShader
      .replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
         material.specularColor*=mix(.104,1.02,sheen1042);
         material.specularShininess=mix(10.,101.,sheen1042);`)
      .replace('#include <opaque_fragment>',`
         vec3 s=pebble1042;
         float chip=226.*s.y+77.*s.z+4.*sin(s.x*6.+s.z*11.);
         float t=1.-smoothstep(.55,2.4,fwidth(chip));
         float flake=1.+(1.-sheen1042)*t*(.029*sin(chip)+.016*cos(1.2*chip+5.*s.z));
         outgoingLight=outgoingLight*flake+diffuseColor.rgb*mix(vec3(.044,.047,.039),vec3(.39,.282,.166),loomNight)*(.68+.32*max(normal.y,0.));
         #include <opaque_fragment>`)
 };
 function mesh(key){
    if(cache.has(key))return cache.get(key);
    const [count,src]=LakeCraft1042[key],u=Uint8Array.from(atob(src),f=>f.charCodeAt(0)),v=new DataView(u.buffer);
    const p=new Float32Array(count*3),n=new Int8Array(count*3),tex=new Uint16Array(count*2),tan=new Int8Array(count*4);
    const rgb=new Uint16Array(count*3),finish=new Uint8Array(count),t=new T.Color();
    for(let i=0,j=0;i<count;i++,j+=20){
       const code=(u[j+17]<<16)+(u[j+18]<<8)+u[j+19];
       finish[i]=code===0xc58f49||code===0x387872||code===0x258885||code===0xfff1d7||code===0xe2993c?231:
          code===0x374044||code===0x95b2b6||code===0x5c8375?152:code===0x70402c||code===0xb17446?75:12;
       t.setHex(code);
       for(let k=0;k<3;k++){
          p[i*3+k]=v.getInt16(j+2*k,true)*.0001;
          n[3*i+k]=v.getInt8(j+6+k);
          rgb[3*i+k]=Math.round(65535*(k===0?t.r:k===1?t.g:t.b))
       }
       for(let k=0;k<4;k++)tan[4*i+k]=v.getInt8(j+9+k);
       for(let k=0;k<2;k++)tex[2*i+k]=v.getUint16(j+13+k*2,true)
    }
    const g=new T.BufferGeometry();
    for(const [k,data,step] of [['position',p,3],['normal',n,3],['color',rgb,3],['uv',tex,2],['tangent',tan,4],['wax1042',finish,1]])
       g.setAttribute(k,new T.BufferAttribute(data,step,k!=='position'));
    g.setIndex(new T.BufferAttribute(new Uint16Array(u.buffer.slice(count*20)),1));
    g.computeBoundingBox();g.computeBoundingSphere();cache.set(key,g);return g
 }
 // A shared, progressive atlas avoids an extra light or high-resolution
 // canvas per room. The shutter is a solid case with an easy-to-read sample.
 const swatches=new Map();
 function print(colour,design){
    const key=colour+'-'+design;
    if(swatches.has(key))return swatches.get(key);
    const t=R8.signTexture(512,344,(p,w,h)=>{
       p.fillStyle='#f3e6c9';p.fillRect(0,0,w,h);
       p.save();p.translate(16,16);p.beginPath();p.rect(0,0,480,312);p.clip();
       p.fillStyle='#d9e3d3';p.fillRect(0,0,w,h);
       const dark='#25565a',lake='#649892',rust='#bd693f';
       p.fillStyle=design%2?'#df8059':'#ecbb59';p.beginPath();p.arc(design%2?365:124,86,47,0,2*PI);p.fill();
       for(let i=0;i<4;i++){
          p.beginPath();p.moveTo(0,330);
          for(let x=0;x<490;x+=4)p.lineTo(x,154+i*28+33*sin(x*.015+design*1.2+i)+8*cos(x*.042+i*.23));
          p.lineTo(490,330);p.closePath();p.fillStyle=[lake,dark,'#f6e8c6',design%2?rust:lake][i];p.fill()
       }
       p.strokeStyle=dark;p.lineWidth=3;p.lineCap='round';
       for(let i=0;i<5;i++){
          const x=211+28*i,y=56+cos(i+design)*21;
          p.beginPath();p.moveTo(x-12,y-7);p.quadraticCurveTo(x-6,y-9,x,y);p.quadraticCurveTo(x+5,y-10,x+11,y-9);p.stroke()
       }
       if(design===2){
          p.fillStyle=rust;p.beginPath();p.moveTo(267,196);p.lineTo(267,69);p.lineTo(325,180);p.closePath();p.fill();
          p.fillStyle='#fff7e5';p.beginPath();p.moveTo(260,107);p.lineTo(259,196);p.lineTo(197,195);p.closePath();p.fill()
       }
       p.restore()
    },'汀岸 · 旅行速写 '+design);
    swatches.set(key,t);return t
 }
 function floor(B,y,slug){
    const {m,q,x:X,z:Z,near}=B,items=new Map(),doors=[];
    const zone={id:slug,x:X,y,z:Z,items,doors,places:[],interactive:[]};
    sections.push(zone);
    const world=(x,z,yaw=0,pitch=-.103)=>({x:X+x,y,z:Z+z,yaw,pitch});
    const point=(name,x,z,u,v,kind='室内',pitch=-.11)=>{
       const p={...world(x,z,Math.atan2(u-x,z-v),pitch),name,kind};
       rooms.push(p);zone.places.push(p);return p
    };
    const pane=(x,h,z,w,hi,d,c,material=oak,a=0,r=0,detail=false)=>{
       (detail?q:m).panel(x,y+h,z,w,hi,d,c,material,r,a?[0,a,0]:null)
    };
    const hit=(x,z,w,d,h,a=0,k='partition',base=0)=>B.wall(x,z,w,d,y+base,y+h,a,k);
    function move(key,x,z,a=0,h=0,scale=1){
       if(!items.has(key))items.set(key,[]);
       const M=new T.Matrix4().makeRotationY(a).scale(new V(scale,scale,scale)).setPosition(x,y+h,z);
       items.get(key).push(M)
    }
    function show(){
       for(const [key,forms] of items){
          const o=new T.InstancedMesh(mesh(key),mat,forms.length);
          forms.forEach((v,i)=>o.setMatrixAt(i,v));o.name='湖岸细作 · '+key;
          o.receiveShadow=true;o.computeBoundingSphere();near.add(o);
          const radius=['BudJar','StillService','SailCarafe','KilnSample'].includes(key)?19:38;
          instances.push({o,X,Z,y,forms,radius})
       }
    }
    const label=(x,z,title,en,a=0,height=2.582,w=1.934)=>{
       const sign=R8.signTexture(432,130,(ctx,W,H)=>{
          ctx.fillStyle='#183f40';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#c49352';ctx.lineWidth=3;
          ctx.strokeRect(5,5,W-10,H-10);ctx.fillStyle='#fff4d8';ctx.textAlign='center';
          ctx.font='600 49px "Songti SC",serif';ctx.fillText(title,W*.5,62,W-32);
          ctx.font='19px Georgia,serif';ctx.fillStyle='#fed78f';ctx.fillText(en,W*.5,102,W-26)
       },title);
       const h=w*130/432;
       pane(x,height,z,w+.049,h+.042,.073,brass,brushed,a,.012);
       R8.printOn(near,sign,x+sin(a)*.038,y+height,z+cos(a)*.038,w,h,a)
    };
    function art(x,z,a,index,size=1.643,h=1.697){
       pane(x,h,z,size+.076,size*.672+.076,.073,teak,oak,a,.018,true);
       R8.printOn(near,print(0,index),x+sin(a)*.039,y+h,z+cos(a)*.039,size,size*.672,a,false)
    }
    // Oriented partition module, with a real opening between the jambs.
    function screen(x,z,length,a=0,height=3.041,kind=0){
       const c=cos(a),s=sin(a);
       const at=(u,v=0)=>[x+u*c+v*s,z-u*s+v*c];
       const piece=(u,h,v,w,t,d,col,material=oak,detail=false)=>{
           const [X,Z]=at(u,v);pane(X,h,Z,w,t,d,col,material,a,0,detail)
       };
       hit(x,z,length,.176,height,a);
       const bottom=kind===2?.576:kind===1?.907:height-.163;
       piece(0,bottom*.5,0,length,bottom,.118,kind===2?teak:kind===1?pine:ivory,kind?oak:stone);
       piece(0,.08,0,length+.009,.16,.164,teak);
       piece(0,bottom+.025,0,length+.027,.063,.18,gold,brushed);
       if(kind){
          const high=height-.141-bottom;
          if(high>0){
            piece(0,bottom+.061+.5*high,0,length-.078,high,.024,0xa7c1b6,glass);
            const n=Math.ceil(length/(kind===2?.175:.889));
            for(let j=1;j<n;j++){
               const u=-length*.5+length*j/n;
               piece(u,bottom+.077+.5*high,.025,kind===2?.043:.036,high,.087,kind===2?teak:gold,kind===2?oak:brushed);
               if(kind===2&&j%4===0)piece(u,bottom+.081+.5*high,.076,.013,high,.011,amber,brushed,true)
            }
          }
       }
       for(const k of [-1,1])piece(k*(length*.5-.05),height*.5,0,.1,height,.18,kind?teak:pine);
       piece(0,height-.074,0,length+.049,.148,.198,kind?teak:pine);
       piece(0,height-.118,.109,length-.145,.023,.03,0xffe9ad,led,true)
    }
    function door(x,z,len,a,centre,gap,height,style,cn,en,front=1){
       const min=-len*.5,max=len*.5,lo=centre-gap/2,hi=centre+gap/2,c=cos(a),s=sin(a);
       if(lo<min+.212||hi>max-.212)throw Error('门距不足 '+cn);
       const move=(u,v=0)=>[x+u*c+v*s,z-u*s+v*c];
       for(const [l,r]of [[min,lo],[hi,max]]){
          const [cx,cz]=move((l+r)*.5);
          screen(cx,cz,r-l,a,height,style)
       }
       const [cx,cz]=move(centre);
       const soffit=2.416;
       hit(cx,cz,gap,.174,height,a,'beam',soffit);
       pane(cx,(soffit+height)*.5,cz,gap,height-soffit,.145,pine,oak,a);
       pane(cx,soffit-.023,cz,gap+.04,.048,.188,brass,brushed,a);
       const [tx,tz]=move(centre,.119*front);
       label(tx,tz,cn,en,front===1?a:a+PI,soffit+.285,Math.min(gap-.161,1.641));
       const path=v=>{const [x,z]=move(centre,v*front);return world(x,z,front>0?-a:PI-a)};
       doors.push({name:cn,point:path(0),from:path(.619),inside:path(-.68),width:gap})
    }
    function counter(x,z,w,d,h,a=0){
       hit(x,z,w,d,h,a,'counter');
       pane(x,.417*h,z,w-.052,.824*h,d-.042,pine,oak,a);
       pane(x,.871*h,z,w-.028,h*.186,d-.03,teak,oak,a);
       pane(x,h-.038,z,w,.076,d,ivory,stone,a,.023);
       for(let s of [-1,1]){
          const dz=s*(d*.5-.013);
          for(const y of [.148,h-.196])pane(x+sin(a)*dz,y,z+cos(a)*dz,w-.11,.026,.022,gold,brushed,a,0,true);
          const n=Math.floor(w/.323);
          for(let i=0;i<n;i++){
             const u=((i+.5)/n-.5)*(w-.123);
             pane(x+u*cos(a)+sin(a)*dz,.446*h,z-u*sin(a)+cos(a)*dz,.025,.59*h,.017,cork,oak,a,0,true)
          }
       }
    }
    function trigger(x,z,txt,fn,r=1.42){
       const p=world(x,z),a=R8.action(p.x,p.y,p.z,r,txt,fn,()=>abs(P.y-y)<.635&&Interaction10.clear(P.x,P.y+1.48,P.z,p.x,p.y+1.12,p.z,true),.829);
       zone.interactive.push({...p,txt,act:a});actions.push(a);return a
    }
    function shelf(x,z,a=0,scale=1){
       move('TideShelf',x,z,a,0,scale);hit(x,z,2.22*scale,.452*scale,2.17*scale,a,'shelf')
    }
    function table(x,z,a=0,full=true){
       move('ReedTable',x,z,a);hit(x,z,1.556,.822,.789,a,'table');
       if(full)for(let i of [-1,1])move('StillService',x+i*.39*cos(a),z-i*.39*sin(a),a+(i>0?PI:0),.7895,.816);
       else move('KilnSample',x,z,a,.7895,.854)
    }
    function chair(x,z,a=0){
       move('CoveChair',x,z,a);hit(x,z,.562,.56,.91,a,'seat')
    }
    function sofa(x,z,a=0){
       move('TideSofa',x,z,a);hit(x,z-.035*cos(a),2.36,.748,1.08,a,'seat')
    }
    return {y,zone,pane,point,show,screen,door,move,hit,trigger,world,counter,label,shelf,table,chair,sofa,art}
 }

 const pi=Math.PI,half=pi*.5,S=[-1,1];
 function guide(title,copy,choices){
    Trips.pick(title,copy,choices.map(([a,b,go])=>[a,b,go||(()=>toast(b,4.7))]))
 }
 function seats(c,key,x,z,a,name,order){
    // A reachable standing point on one side of a two-seat settee.
    const away=a===0?1:-1,benches=[-.543,.543];
    const exit=c.world(x-1.724,z+.27*away,a?0:pi,-.112);
    c.trigger(x-1.724,z+.27*away,name+' · 靠窗小坐',()=>{
       const seat=state.seat,place=c.world(x+benches[seat],z+.109*away,a===0?pi:0);
       if(state.peer&&hypot(state.peer.x-place.x,state.peer.z-place.z)<.54&&Math.abs(state.peer.y-place.y)<.48){toast('这边已有人，另一侧还有空位。');return}
       let third=false;
       const s={kind:'lakeBooth1042',title:'休息',pad:true,exit:()=>{
           const h=roomForBoth1042(exit,s.origin);return h||s.origin
       }};
       const labels=[['KeyC','看向同伴',()=>{third=!third;optics.reset()}],['KeyF','留影',()=>Trips.snapshot(name)],['KeyE','起身',()=>Trips.leave(true)]];
       if(order)labels.unshift(['Space','点餐',()=>{Trips.leave(true);order()},'main']);
       s.buttons=labels;
       s.tick=(dt,j)=>{
          s.pan=clamp(s.pan+1.4*j.h*dt,-1.35,1.35);s.tilt=clamp(s.tilt+j.v*dt,-.64,.67);
          const p=s.origin,r=R8.smooth(0,.719,s.t),u=R8.smooth(0,.289,s.t);
          const avatar=partnerModels[seat];
          const up=avatar.type==='blue'?(avatar.root.userData.skirt103?.052:.07):.089;
          P.z=R8.lerp(p.z,place.z,u);P.x=R8.lerp(p.x,place.x,r);
          P.y=R8.lerp(p.y,c.y+up,R8.smooth(.4,.749,s.t));
          P.yaw=p.yaw+shortAngle(place.yaw-p.yaw)*r;P.pitch=-.113;
          Trips.status(name,'按 C 环顾桌边　·　F 留影　·　E 起身')
       };
       s.lens=()=>{
          const center=c.world(x,z);
          if(third&&s.t>.72)Trips.gaze(new V(center.x+.234,c.y+1.573,center.z+2.443*away),new V(center.x,c.y+1.072,center.z),57);
          else Trips.camera(P.x,P.y+1.623-.42*R8.smooth(.36,.763,s.t),P.z,P.yaw+s.pan,P.pitch+s.tilt,67)
       };
       s.cast=t=>{
          if(!third||s.t<.72)return;
          const actor=partnerModels[seat];actor.root.visible=true;actor.root.position.set(P.x,P.y,P.z);
          actor.root.rotation.set(0,a,0);actor.pose(t,0,false,'休息')
       };
       s.free=()=>{partnerModels[seat].root.visible=false};
       Trips.begin(s)
    },1.134)
 }
 function roomForBoth1042(aim,origin){
    for(const q of [origin,aim]){
       const v=safeSite(q.x,q.z,q.y,false,1.29,state.peer);
       if(v&&abs(v.y-q.y)<.109)return {...q,...v}
    }
    return null
 }
 function kitchen(B,y,order){
    const c=floor(B,y,'lakeTable10'),{screen,door,move,point,pane,hit,chair,sofa,table,shelf,counter,label,trigger,art}=c;
    // All four wings are off the public cross-route. Preserve the existing
    // cash desk, window doors, and axial path from the park to both decks.
    door(2.372,-4.769,5.583,half,.116,1.893,3.183,1,'澄波小厅','COVE   /   04',-1);
    screen(5.93,-1.991,7.081,0,3.183,2);
    door(-2.41,-4.847,5.47,half,.278,1.812,3.196,1,'临湖备餐','KITCHEN   /   PASS');
    screen(-5.98,-2.146,7.124,0,3.191,1);
    for(const s of S){
       const x=s*5.907;
       pane(x,3.224,-4.774,7.263,.124,5.704,teak);
       for(let i=-7;i<=7;i++){
          const u=x+i*.461;
          pane(u,3.126,-4.775,.069,.094,5.486,i%4===0?amber:cork);
          if(i%4===0)pane(u,3.069,-4.775,.034,.023,5.332,0xffe6ab,led)
       }
       for(const j of S){
          const v=x+j*3.479;
          pane(v,1.566,-2.109,.169,3.138,.169,teak);
          hit(v,-2.109,.171,.171,3.154,0,'post')
       }
    }
    screen(2.701,4.734,5.78,half,2.761,2);
    screen(3.595,1.901,1.945,0,2.761,2);
    screen(-2.645,5.166,4.967,half,2.943,0);
    screen(-3.617,2.776,2.032,0,2.943,1);
    screen(-8.713,2.811,1.214,0,2.618,2);
    label(-3.67,2.641,'落霞茶室','EVENING TEA',pi,2.218,1.691);
    label(3.628,1.766,'湖畔书席','BOOKS & CAKES',pi,2.212,1.58);
    art(-2.542,5.492,half,1,2.174,1.694);
    art(-2.75,5.29,-half,2,2.213,1.764);
    // Diners look back over the long sides of the tables. Wall-side
    // seating keeps both approach paths beside the service open.
    for(const [x,z,a,caption] of [[5.855,-6.917,0,'澄波小厅'],[-6.182,6.826,pi,'落霞茶室'],[5.687,6.851,pi,'湖畔书席']]){
       const f=a===0?1:-1,v=z+f*1.079;
       sofa(x,z,a);table(x,v,a);
       for(const s of S)chair(x+s*.474,v+f*.917,a===0?pi:0);
       move('BudJar',x,v+.065*f,0,.7895,.751);
       pane(x,.002,v+.069*f,3.293,.003,2.848,a===0?0x4d756d:x>0?0xcbb594:0xb3785f,wool,0,.001);
       // Narrow woven edge, flush with the floor at this scale.
       for(const k of S)pane(x,.004,v+.069*f+1.341*k,3.106,.001,.023,0xf1deb3,wool,0,.004,true);
       seats(c,'room',x,z,a,caption,order);
       point(caption,x-2.067,v,x,v);
       const h=2.465;
       pane(x,2.854,v,1.49,.085,.091,brass,brushed);
       for(const k of S){
          const u=x+.493*k,top=a===0?3.15:4.249;
          pane(u,(top+h)*.5,v,.021,top-h,.021,brass,brushed);
          pane(u,h,v,.531,.083,.221,0xffdf8e,led,0,.032)
       }
    }
    shelf(8.661,5.283,-half,.92);
    shelf(8.667,-4.537,-half,.961);
    counter(6.973,2.515,2.972,.828,.932);
    move('SailCarafe',6.637,2.48,0,.932,1.22);
    move('BudJar',7.843,2.511,0,.932,1.19);
    move('StillService',6.112,2.462,0,.932,.943);
    trigger(6.886,3.685,'汀畔 · 茶点与饮品',order);
    point('水吧',6.886,3.686,6.86,2.492,'室内',-.354);
    // Visible dish pass, fresh plates and separate larder in the west.
    counter(-5.196,-6.551,4.686,1.017,.945);
    counter(-6.847,-3.047,3.421,.781,1.054);
    counter(-8.885,-5.371,3.368,.783,.92,half);
    for(let s of [-1,0,1]){
       move('StillService',-6.823+s*.942,-3.066,pi,1.054,.935);
       move('SailCarafe',-5.25+s*.766,-6.585,0,.945,1.206)
    }
    for(let j=0;j<2;j++)for(let k=0;k<6;k++){
       qPlate(B.q,-8.869,y+.926+k*.026,-4.816-j*.63)
    }
    pane(-4.032,2.153,-7.358,2.318,.127,.315,teak);
    for(let i=0;i<7;i++)pane(-5.014+.323*i,1.732,-7.291,.155,.505,.135,i%2?gold:ivory,brushed,0,.046,true);
    point('备餐间',-3.632,-4.61,-6.81,-3.23);
    trigger(-5.835,-4.203,'备餐间 · 查看配餐单',()=>guide('今日配餐单','烘焙和冷盘由两侧送进来。三道菜用不同颜色的盘边。',[
       ['湖上定食','青边餐盘 · 香草烤鱼和饭'],['双莓午茶','红陶盘 · 茶香点心和鲜果'],['回到点单柜','沿着出餐窗边的白色步道回去。']
    ]));
    c.show()
 }
 function qPlate(m,x,y,z){
    m.disc(x,y,z,.161,.023,ivory,stone,20);m.hoop(x,y+.012,z,.15,.003,pine,brushed,'y',20)
 }

 function glassworks(B,Y,select){
    for(let k=0;k<3;k++){
       const c=floor(B,Y[k],'lakeGlass10-'+(k+1));
       const {y,pane,door,screen,move,counter,hit,point,trigger,shelf,art,chair,table,sofa,label}=c;
       if(k===0){
          // Two process rooms flank the hotshop. The full 3.38 m band
          // between them and the entry stays clear of the glassblowing jig.
          for(const sign of S){
             const x=sign*5.529;
             door(x,-1.989,6.316,0,sign*1.273,1.72,3.337,1,sign<0?'冷加工间':'退火室',sign<0?'COLD   SHOP':'ANNEALING');
             screen(sign*2.39,-4.051,4.151,half,3.337,sign<0?2:0);
             pane(x,3.373,-4.047,6.41,.113,4.222,teak);
             for(let j=-2;j<=2;j++){
                pane(x+j*1.172,3.296,-4.08,.091,.102,3.864,amber);
                pane(x+j*1.172,3.237,-4.08,.022,.023,3.812,0xffe1ae,led,0,0,true)
             }
             point(sign<0?'磨边与校样':'退火与取样',sign*6.822,-3.068,sign*7.9,-4.532)
          }
          // The stands of the existing glass collection remain in the
          // centres of these rooms; tools and shelves are on their walls.
          move('TorchBench',-8.063,-4.443,half);hit(-8.063,-4.443,.799,2.003,1.24,0,'table');
          counter(-4.456,-5.755,3.015,.682,.836);
          move('KilnSample',-4.073,-5.727,0,.836,.862);
          move('SailCarafe',-5.519,-5.711,0,.836,1.061);
          move('Annealer',7.894,-4.616,-half);hit(7.774,-4.616,1.274,1.212,1.503,0,'equipment');
          move('Annealer',6.023,-5.461,0,0,.787);hit(6.023,-5.353,.986,.963,1.194,0,'equipment');
          counter(3.672,-5.638,1.902,.741,.886);
          move('KilnSample',3.616,-5.628,0,.886,.72);
          trigger(6.812,-4.199,'退火室 · 看样品',()=>guide('同一批琉璃','炉前的颜色比冷却后的试片更亮。选一种，带到中央吹制台看看。',select()));
          trigger(-6.98,-4.268,'冷加工间 · 试片和工具',()=>guide('冷作台','左侧长架放吹管，右侧小罐收纳金属钳。',[
             ['看磨边样品','杯沿的半圆倒角比侧壁更容易捕捉高光。'],['看旋纹试片','去二楼对比同一色料、不同转速留下的纹路。']
          ]));
          for(const s of S){
             counter(s*7.454,4.162,.874,2.063,.791);
             move('SailCarafe',s*7.478,3.58,s*half,.791,1);
             move('BudJar',s*7.438,4.64,0,.791,1.35);
             screen(s*6.519,4.262,3.386,half,2.309,2)
          }
       }else if(k===1){
          // Low-sill glazing keeps the collection visible through the aisle.
          for(const side of S){
             const x=side*5.178;
             screen(side*2.158,-3.924,2.88,half,2.637,side===1?2:1);
             screen(x,-1.507,2.788,0,2.647,0);
             art(x,-1.417,0,side===1?4:2,2.156);
             label(x,-1.378,side>0?'透光试样':'炉火与湖光',side>0?'TRANSMISSION':'LIGHT & WATER',0,2.384,1.292);
             screen(side*6.798,3.428,3.157,half,2.42,2);
             point('对照展台',side*3.036,-2.12,side*4.98,-3.1)
          }
          // A strip of colours facing the stair, between the original plinths.
          counter(-4.622,4.986,3.748,.738,.829);
          move('KilnSample',-5.486,4.963,pi,.829,.836);
          move('KilnSample',-4.033,4.963,0,.829,.955);
          trigger(-3.196,4.115,'试片展 · 换一种光色',()=>guide('星湾琉璃试片','挑选下次吹制使用的色料。',select()),1.081);
          point('配色台',-3.196,4.115,-4.462,4.991,'室内',-.351);
          pane(4.473,.025,3.06,3.848,.044,1.478,0x9e8160,wool);
       }else{
          // The lantern is roofed despite the terrace label. Its compact
          // library must stay clear of the diagonal line from the upper flight.
          for(const s of S){
             screen(s*2.381,-3.157,3.15,half,2.574,s<0?1:2);
             screen(s*4.321,-1.604,1.184,0,2.574,0);
             shelf(s*5.868,-3.304,-s*half,.898);
             label(s*4.341,-1.475,s>0?'工艺志':'湖岸志',s>0?'CRAFT':'SHORE',0,1.878,.978);
             art(s*2.276,-3.113,-s*half,s<0?1:3,1.825);
             point('侧廊阅读角',s*3.057,-2.246,s*5.953,-3.262)
          }
          table(-4.119,-3.562,0,false);
          chair(-4.671,-2.641,pi);
          chair(-3.768,-2.641,pi);
          move('TorchBench',4.117,-4.112);hit(4.117,-4.112,2.006,.802,1.26,0,'table');
          trigger(4.196,-2.845,'工艺志 · 读吹管手记',()=>guide('玻璃工坊 · 手记','玻璃匠把风、火和旋转都画进了一张工作图。',[
            ['第一步 · 烘热','一层把料团送到炉口，看到橙色再取出。'],['第二步 · 吹制','趁热短按吹气，停下来观察变化。'],['第三步 · 旋纹','边转边看纹路。慢转一圈，和快速转动比一比。']
          ]));
          trigger(-3.003,-2.818,'湖岸志 · 看一页色谱',()=>guide('湖的颜色','读完选一种色料，回楼下吹一盏灯。',select()),1.057)
       }
       c.show()
    }
 }
 function sail(B,y){
    const c=floor(B,y,'lakeSail10'),{pane,screen,door,counter,move,point,label,trigger,art,hit}=c;
    // The existing sails hang from a separate ridge beam. The departure
    // aisle passes between the two trusses and continues to the landing.
    for(const s of S){
       door(5.131*s,-1.594,6.505,0,-.873*s,3.817,3.094,1,s<0?'航线登记':'茶水补给',s<0?'ROUTE   DESK':'SPRING   WATER');
       screen(s*1.94,-3.969,4.8,half,3.094,s<0?0:2);
       pane(5.441*s,3.148,-3.977,5.881,.129,4.923,teak);
       for(let j=-3;j<4;j++){
          const u=s*5.456+j*.779;
          pane(u,3.056,-3.948,.067,.079,4.622,j%2?amber:cork);
          if(j%3===0)pane(u,3.009,-3.948,.031,.019,4.493,0xffe7ae,led)
       }
       point(s<0?'船务登记':'水吧',s*5.46,-2.461,s*5.39,-4.648,'室内',-.184)
    }
    art(-1.834,-4.038,half,2,3.236,1.461);
    for(const u of [3.949,5.446,6.958])move('SailCarafe',u,-4.34,0,1.014,1.047);
    counter(-7.971,3.892,1.028,3.58,.803);
    move('BudJar',-8.01,5.009,0,.803,1.48);
    for(let i=0;i<3;i++)move('SailCarafe',-7.967,2.629+i*.745,-half,.803,1.135);
    screen(-2.499,4.072,4.524,half,2.502,2);
    label(-2.364,4.372,'候船小间','WAITING',half,1.79,1.569);
    point('候船座',-5.02,2.684,-5.244,5.32);
    trigger(-5.13,3.218,'候船室 · 航行手册',()=>guide('星湾里 · 候船室','船务登记在北侧，沿湖向东转可抵达寻光码头。',[
       ['看码头方向','跟着金色标记去码头',()=>navigateTo('lakeBoat10')],['看湖心艺廊','跟着金色标记去汐花艺廊',()=>navigateTo('lakeGallery10')]
    ]));
    c.show()
 }
 function bird(B,y,upper,watch){
    for(const top of [false,true]){
       const c=floor(B,top?upper:y,'lakeHide10-'+(top?2:1));
       const {pane,screen,door,counter,label,move,hit,chair,shelf,art,point,trigger}=c;
       if(!top){
          // The ground floor keeps its central relief and the route north.
          for(const s of S){
             screen(s*2.731,-2.681,2.647,half,2.481,1);
             screen(s*4.34,-1.354,1.213,0,2.486,0);
             art(s*4.331,-1.256,0,s>0?1:3,1.001,1.694);
             shelf(s*5.3,1.731,-s*half,.776);
             point('鸟类图鉴',s*4.364,.146,s*5.3,1.731);
             trigger(s*4.301,1.57,s>0?'候鸟图鉴 · 银鸥与燕鸥':'候鸟图鉴 · 白鹭',()=>guide('苇影观鸟屋','先认一认轮廓，再到二层的望远镜找它们。',[
               ['白鹭','颈向后弯，脚拖在身体后方。'],['银鸥','翼宽而长，贴着湖面的亮光滑行。'],['燕鸥','尾部分叉，常常从空中俯冲。']
             ]))
          }
       }else{
          for(const s of S){
             screen(s*5.104,-2.88,3.176,half,1.584,2);
             counter(s*3.243,-1.226,2.203,.648,.782);
             move('BirdScope',s*3.51,-2.615,-.184*s);
             hit(s*3.51,-2.615,.459,.587,1.284,0,'instrument');
             pane(s*3.211,.796,-1.218,1.39,.026,.42,ivory,stone,0,.01,true);
             for(let i=-1;i<=1;i++)pane(s*3.211+i*.383,.82,-1.221,.329,.038,.348,[plum,forest,teak][i+1],oak,0,.016,true);
             trigger(s*3.271,-3.562,'观测小间 · 寻找湖鸟',watch);
             point('观测小间',s*4.292,-3.463,s*3.561,-1.82,'半室外',-.217)
          }
       }
       c.show()
    }
 }
 const qNear=[17,22,31];
 detailCallbacks.push((camera,q)=>{
    const p=camera.position;
    for(const v of instances){
       const {o,X,Z,y,forms}=v;
       const reach=v.radius===19?qNear[q]:v.radius+q*3;
       if(abs(X-p.x)>reach+16||abs(Z-p.z)>reach+16||abs(p.y-y)>10){o.visible=false;continue}
       let mask=0,bit=1;
       for(const M of forms){
          const t=M.elements;
          const d=(X+t[12]-p.x)**2+(Z+t[14]-p.z)**2+((t[13]+.78-p.y)*1.33)**2;
          if(d<reach*reach)mask|=bit;bit<<=1
       }
       o.visible=mask!==0;
       if(!mask||v.mask===mask)continue;
       v.mask=mask;o.count=0;
       for(let j=0;j<forms.length;j++)if(mask&(1<<j))o.setMatrixAt(o.count++,forms[j]);
       o.instanceMatrix.needsUpdate=true
    }
 });
 return {glassworks,sail,bird,kitchen,sections,actions,rooms,cache}
})();
