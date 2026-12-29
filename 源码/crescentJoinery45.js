// 湾心酒店 · 四种床畔隔扇，衣帽间折屏和旅行箱。
// 各组坐标已在 Blender 工程中校准到房间原点，几何在十六层间共享。
const CrescentJoinery45=(()=>{
 'use strict';
 const source=CrescentCarvings45,geometry=new Map(),instances=[],variants=new Map();
 function piece(code){
    if(geometry.has(code))return geometry.get(code);
    const [n,count,anchor,scale,encoded]=source.parts[code],buf=islandBytes(encoded);
    const bytes=new Uint8Array(buf),normal=new Int8Array(buf),words=new Int16Array(buf);
    const xyz=new Float32Array(n*3),norm=new Int8Array(n*3);
    const dye=new Float32Array(n*3),uv=new Float32Array(n*2),surface=new Uint8Array(n*3);
    for(let i=0;i<n;i++){
       const k=i*7,j=i*14,type=source.palette[bytes[j+9]];
       for(let c=0;c<3;c++){
          xyz[i*3+c]=anchor[c]+words[k+c]/scale[c];norm[i*3+c]=normal[j+6+c];
          dye[i*3+c]=type[c]
       }
       uv[i*2]=words[k+5]/3300;uv[i*2+1]=words[k+6]/3300;
       surface.set([Math.round(type[3]*255),Math.round(type[4]*255),type[5]],i*3)
    }
    const g=new T.BufferGeometry();
    for(const [field,arr,k,normalised=false] of [
      ['position',xyz,3],['normal',norm,3,true],['color',dye,3],
      ['uv',uv,2],['marquetry45',surface,3]
    ])g.setAttribute(field,new T.BufferAttribute(arr,k,normalised));
    g.setIndex(new T.BufferAttribute(new Uint16Array(buf,n*14,count),1));
    g.computeBoundingBox();g.computeBoundingSphere();
    geometry.set(code,g);return g
 }
 function finish45(finish,k){
    if(variants.has(k))return variants.get(k);
    const base=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
    const m=finish(base,'眠屿 · 丝线与铜嵌饰');base.dispose();
    const shade=m.onBeforeCompile;
    m.customProgramCacheKey=()=> 'crescent-inlay-v1';
    m.onBeforeCompile=(sh,...args)=>{
       shade.call(m,sh,...args);
       sh.uniforms.ashGrain45={value:islandTextures.wood};
       sh.uniforms.carveLut45={value:lut};
       sh.uniforms.teint45={value:new V().fromArray([
          [1.04,.992,.926],[.913,1.018,1.11],[1.1,.941,.829],[.961,1.068,.928]
       ][k])};
       const vary='varying vec2 veneer45; varying vec3 inlay45;\n';
       sh.vertexShader=vary+'attribute vec3 marquetry45;\n'+sh.vertexShader
        .replace('#include <uv_vertex>','#include <uv_vertex>\n veneer45=uv;inlay45=marquetry45;');
       sh.fragmentShader=vary+'uniform sampler2D ashGrain45,carveLut45; uniform vec3 teint45;\n'+sh.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec2 a45=veneer45;
          float n45=texture2D(carveLut45,a45*vec2(.741,1.07)).g;
          float tag45=inlay45.z;
          float grain45=0.;
          if(tag45<1.5){
             vec3 ash45=texture2D(ashGrain45,a45*vec2(.579,.298)).rgb;
             diffuseColor.rgb*=.836+vec3(.727,.784,.782)*ash45;
             grain45=.074*(n45-.5);
          }else if(tag45<2.5){
             vec2 a=a45*vec2(82.,107.);
             float resolve=1.-smoothstep(.161,.524,max(fwidth(a.x),fwidth(a.y)));
             grain45=resolve*.035*cos(a.x*6.283)*cos(a.y*6.283)+.054*(n45-.5);
             diffuseColor.rgb*=teint45*(1.+2.*grain45);
          }else if(tag45>4.5){
             float mark45=texture2D(carveLut45,a45*vec2(1.58,3.29)).r;
             grain45=.165*(mark45-.5);
             diffuseColor.rgb*=.869+.2*n45+grain45;
          }else{
             grain45=.103*(n45-.5);
             diffuseColor.rgb*=1.+grain45*.51;
          }`)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(inlay45.x/255.+grain45,.103,.939);')
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=inlay45.y/255.;')
        .replace('#include <opaque_fragment>',`
          float glint45=inlay45.y/255.;
          float streak45=abs(dot(reflect(-normalize(vViewPosition),normal),normalize(vec3(.34,.588,.61))));
          float rake45=.087+.24*pow(streak45,3.);
          outgoingLight+=diffuseColor.rgb*glint45*(rake45+.075*n45);
          if(tag45>5.5)outgoingLight+=diffuseColor.rgb*(.26+1.21*sw10.x);
          #include <opaque_fragment>`)
    };
    variants.set(k,m);return m
 }
 const notes=[
   ['窗边的座位','我给你留着。','你坐在我旁边，','海风坐对面。'],
   ['我把书签','夹在潮汐那页。','下次来读，','还从这里开始。'],
   ['棋盘上那步，','我想了好久。','最后还是想','和你走一边。'],
   ['两张空白车票，','你选去程。','回程那张，','我们先不填。']
 ];
 function stationery(r,side){
    return R8.canvasTexture(392,440,(p,w,h)=>{
       const cover=side===0,sweet=side===1;
       const paper=sweet?'#faecda':'#e5f0e6',ink=cover?'#fff1d7':sweet?'#883d37':'#234754';
       p.fillStyle=cover?'#285b5c':paper;p.fillRect(0,0,w,h);
       const rim=cover?'#edc389':sweet?'#b56159':'#467887';
       p.save();p.strokeStyle=rim;p.lineWidth=4;p.strokeRect(7,7,w-14,h-14);
       p.setLineDash([8,9]);p.lineWidth=2;p.strokeRect(17,17,w-34,h-34);p.restore();
       const txt=(s,x,y,pt,c=ink,b=600)=>{
           p.fillStyle=c;p.font=b+' '+pt+'px "Songti SC","STSong","Noto Serif CJK SC","Microsoft Yahei",serif';
           p.textAlign='center';p.fillText(s,x,y,w-62)
       };
       const disc=(x,y,R,c)=>{p.beginPath();p.fillStyle=c;p.arc(x,y,R,0,TAU);p.fill()};
       const strawberry=(x,y)=>{
          p.save();p.translate(x,y);p.scale(.92,.92);p.beginPath();
          p.moveTo(0,-35);p.bezierCurveTo(57,-61,64,-9,26,40);p.bezierCurveTo(2,71,-6,65,-29,37);
          p.bezierCurveTo(-65,-15,-46,-61,0,-35);p.closePath();p.fillStyle='#c64f42';p.fill();
          for(const [a,b]of [[-29,-14],[0,-14],[29,-14],[-14,4],[16,4],[1,22],[-9,35],[10,36]])disc(a,b,3.2,'#f8cf8c');
          p.beginPath();p.moveTo(-42,-43);for(const [u,v]of [[-11,-43],[-7,-66],[6,-47],[40,-46],[21,-32],[28,-20],[1,-31],[-17,-21],[-14,-34]])p.lineTo(u,v);p.fillStyle='#53744e';p.fill();p.restore()
       };
       const berry=(x,y)=>{
          disc(x,y,43,'#35557b');disc(x-9,y-10,30,'#48668a');
          p.beginPath();p.fillStyle='#172e54';
          for(let i=0;i<10;i++){const a=i*PI/5,R=i%2?10:20;p.lineTo(x+7+R*cos(a),y-12+R*sin(a))}
          p.fill();disc(x-15,y-11,4,'#bcccdc')
       };
       if(cover){
          txt('双 汀　·　'+r.code,w/2,86,34);
          p.strokeStyle='#dbbb83';p.lineWidth=3;p.beginPath();p.ellipse(195,207,133,79,-.15,0,TAU);p.stroke();
          strawberry(143,201);berry(249,203);
          txt('同行签',w/2,356,47);txt('T W I N   B E R R Y',w/2,404,19,rim)
       }else{
          (sweet?strawberry:berry)(193,91);
          txt(sweet?'大草莓':'大蓝莓',w/2,198,34);
          const note=notes[r.lounge];
          txt(note[sweet?0:2],w/2,276,39,ink,500);
          txt(note[sweet?1:3],w/2,337,39,ink,500);
          txt('C R E S C E N T　 /　'+r.code,w/2,399,21,rim)
       }
    },'双汀 · 同行签')
 }
 function folio(parent,r){
    const g=R8.group('双汀 · 压花皮签',parent,-.125,.132,.218),leaf=R8.group('折叠封套',g);
    const w=.107,h=.122,th=.0034;
    const brass=R8.model(g,false);
    brass.pipe([[.004,.057,0],[.003,.081,-.01],[.009,.119,-.071],[.025,.138,-.186]],.0028,0x65402e,R8.oak,7,13);
    brass.disc(0,0,.004,.0044,.133,0xc19960,R8.brushed,10);
    const z=R8.model(leaf,false);
    for(const [owner,base]of [[brass,-.003],[z,.0065]]){
       owner.panel(.055,0,base,w+.004,h+.004,th,0x8b6137,R8.brushed,.0015)
    }
    brass.end();z.end();
    const card=(owner,x,z,side,a=0)=>{
      const tex=stationery(r,side);
      const m=new T.MeshBasicMaterial({map:tex,side:T.FrontSide,toneMapped:false,color:0xf6f1ea});
      const page=new T.Mesh(new T.PlaneGeometry(w,h),m);
      page.name='同行签 · '+(side===0?'折面':side===1?'草莓':'蓝莓');
      page.rotation.y=a;page.position.set(x,0,z);owner.add(page);return page
    };
    card(leaf,.055,.00842,0);card(leaf,.055,.00462,1,PI);card(g,.055,-.00112,2);
    leaf.position.z=.0045;
    for(const o of leaf.children)o.position.z-=.0045;
    leaf.updateMatrix();g.visible=false;
    return {g,leaf}
 }
 // The reflected eye is provided by Gateway10. The glass and its
 // elliptical bezel are in the same room coordinate system.
 const vanity45={
   x:-5.977,y:1.843,z:-1.129,w:1.367,h:1.787,
   target:new T.WebGLRenderTarget(366,474,{depthBuffer:true}),
   knob:{value:0},pane:null
 };
 const F=vanity45;
 F.pane=new T.ShaderMaterial({
   side:T.DoubleSide,
   uniforms:{image45:{value:F.target.texture},live45:F.knob},
   vertexShader:`varying vec2 paneUV45;
     void main(){paneUV45=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D image45;
     uniform float live45;
     varying vec2 paneUV45;
     void main(){
        float k45=length(paneUV45-.5);
        vec3 room45=texture2D(image45,paneUV45).rgb;
        vec3 col45=mix(vec3(.325,.399,.405),room45*vec3(.971,.969,.956)+vec3(.012,.021,.024),live45);
        col45+=smoothstep(.485,.498,k45)*vec3(.095,.077,.069);
        // Scene shaders already encode the reflected image to sRGB.
        gl_FragColor=vec4(col45,1.);
     }`
 });
 F.pane.name='湾心 · 更衣镜';
 let apothecary=null;
 function labels45(finish){
    if(apothecary)return apothecary;
    const tex=R8.canvasTexture(960,114,(g,w,h)=>{
       const names=['柚 花','山 茶','青 藤'];
       const detail=['CITRUS   /   BALM','CAMELLIA   /   MILK','VINE   /   MIST'];
       for(let k=0;k<3;k++){
          g.fillStyle=['#fff0d7','#f9f2e2','#e0ece1'][k];g.fillRect(k*320,0,320,114);
          g.fillStyle=['#87433a','#604832','#185950'][k];
          let x=k*320;
          g.fillRect(x+7,4,306,3);g.fillRect(x+7,107,306,3);
          for(let j of [-1,1]){
             const a=x+160+110*j;
             for(let n=0;n<5;n++){
                const t=j*TAU*n/5;
                g.beginPath();g.ellipse(a+12*cos(t),55+12*sin(t),12.6,5.5,t,0,TAU);g.fill()
             }
          }
          g.font='bold 46px "Songti SC","STSong",serif';g.textAlign='center';g.fillText(names[k],x+160,58);
          g.font='600 15px sans-serif';g.fillText(detail[k],x+160,87)
       }
    },'湾心 · 盥具三款');
    const mat=finish(new T.MeshStandardMaterial({roughness:.7,side:T.FrontSide}),'盥具腰封');
    mat.map=tex;
    const g=new T.BufferGeometry(),pos=[],norm=[],uv=[],ix=[];
    for(const [i,[x,z,r,h]] of [[-1.096,.346,.061,.122],[-.93,.323,.066,.214],[-.774,.406,.051,.143]].entries()){
       for(let j=0;j<=20;j++){
          const a=2.35*(.5-j/20);
          const o=pos.length/3;
          for(let k of [0,1]){
             const fraction=.282+.285*k;
             pos.push(x+(r+.00126)*sin(a),.855+h*fraction,-z-(r+.00126)*cos(a));
             norm.push(sin(a),0,-cos(a));uv.push((i+.018+.964*j/20)/3,.015+k*.97)
          }
          if(j)ix.push(o-2,o,o-1,o-1,o,o+1)
       }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingSphere();
    apothecary={g,mat};return apothecary
 }
 function install(v,r,finish,fixed,action,inside){
    const m=finish45(finish,r.lounge);
    const add=(key,name)=>{
       const o=new T.Mesh(piece(key),m);
       o.name=r.code+' · '+name;o.receiveShadow=true;v.add(o);return o
    };
    const a=add(String(r.style),'床畔屏'),b=add('return','更衣廊');
    const body=(x,z,w,h,d)=>fixed(r.x+x,r.y,r.z+z,w,h,d,0,'bayFurnishing');
    body(-1.754,.435,.378,2.598,2.96);
    body(-2.182,-.843,.883,2.754,.171);
    body(-1.811,-1.304,.252,2.747,.918);
    body(-1.79,-4.967,.27,2.925,1.64);
    body(-1.977,-5.777,.567,2.921,.308);
    const console45=add('dresser','梳妆台与软凳');
    console45.position.set(F.x,0,-1.054);
    const glass=new T.Mesh(new T.CircleGeometry(1,64),F.pane);
    glass.name='湾心 · 试衣镜 '+r.code;
    glass.position.set(F.x,F.y,F.z);glass.scale.set(F.w*.5,F.h*.5,1);v.add(glass);
    body(F.x,-1.371,2.906,.835,.631);
    body(F.x,-1.916,.659,.502,.664);
    const print=labels45(finish),mark=new T.Mesh(print.g,print.mat);
    mark.name=r.code+' · 山茶与青藤';mark.position.copy(console45.position);v.add(mark);
    const info={r,a,b,glass,mark};instances.push(info);
    action(r.x+F.x,r.y,r.z-2.98,'梳妆镜 · 打开衣橱',()=>{
       if(inside())Closet103.open()
    },1.106,inside);
    if(r.style===2){
       const x=r.lounge%2===0?-6.532:-4.688;
       const ang=[-.083,.148,.066,-.123][r.lounge];
       const root=R8.group('双汀 · 轻旅行',v,x,.505,3.465,ang);
       const bag=new T.Mesh(piece('bag'),m);bag.name=r.code+' · 随身箱';
       bag.receiveShadow=true;root.add(bag);
       fixed(r.x+x,r.y+.499,r.z+3.465,.547,.338,.429,ang,'bayFurnishing');
       let ticket=null;
       function make(){
          if(!ticket){ticket=folio(root,r);Object.assign(info,{ticket})}
          ticket.g.visible=true;return ticket
       }
       const tx=r.x+x,tz=r.z+3.465;
       const show=()=>{
          if(!inside())return;
          const {leaf}=make();
          const s={kind:'rest9',title:'双汀 · 同行签',pad:true,exit:{...P},goal:0,amount:0};
          const lens=(u,h,d)=>new V(tx+u*cos(ang)+d*sin(ang),r.y+.505+h,tz-u*sin(ang)+d*cos(ang));
          s.buttons=[['KeyR',()=>s.goal?'合上':'翻开',()=>{s.goal=1-s.goal},'main'],
            ['Space','留影',()=>Trips.snapshot('双汀 · '+r.code+' 同行签')],['KeyE','放回',()=>Trips.leave(true)]];
          s.tick=(dt,j)=>{
             if(!inside()){Trips.leave(true);return}
             s.amount=clamp(s.amount+clamp(s.goal-s.amount,-dt*1.797,dt*1.797),0,1);
             s.pan=clamp(s.pan+j.h*dt,-.126,.126);s.tilt=clamp(s.tilt+j.v*dt,-.064,.096);
             leaf.rotation.y=-3.113*R8.smooth(0,1,s.amount);leaf.updateMatrix();
             Trips.status(s.title,s.amount>.98?'一人一半，放在一起读。':'按 R 翻开小皮签，空格留影。')
          };
          s.lens=()=>{
             const q=R8.smooth(0,1,s.amount),mobile=cam.aspect<1;
             const target=-.07-.055*q;
             Trips.gaze(lens(target+.146*s.pan,.136+.129*s.tilt,.622+(mobile?.218:0)),lens(target,.132,.226),mobile?31:26)
          };
          s.free=()=>{leaf.rotation.y=0;leaf.updateMatrix()};
          Trips.begin(s)
       };
       action(tx,r.y,tz+.927,'双汀 · 翻看同行签',show,.774,inside);
       info.update=(p,q)=>{
          const near=(p.x-tx)**2+(p.z-tz)**2+(p.y-r.y-.676)**2<(q?33.64:16);
          if(near)make();else if(ticket)ticket.g.visible=false
       }
    }
    return (p,q)=>{
       mark.visible=(p.x-r.x-F.x)**2+(p.z-r.z+1.38)**2<(q?30.25:14.44);
       if(info.update)info.update(p,q)
    }
 }
 return {install,instances,vanity45}
})();
