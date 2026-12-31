// BankHalls104 / Blender 4.5.18. Install once per parcel. No network calls.
const BankHalls104=(()=>{
 'use strict';
 const {plans,colours,meshes}=BankMeshes104;
 const {sin,cos,hypot,abs,max,min,PI}=Math,sites=[],byId=new Map(),clerks=[],cache=[];
 const shades=['#114844','#893e2b','#164f6b'];
 const styles=['铜穹','木庭','潮廊'],fallback=['总行','草莓岛分行','蓝莓岛分行'];
 const labelOf={home:'账户总览',deposit:'存入岛币',withdraw:'取出岛币',statement:'查询账单',save:'定期存款',transfer:'转给同伴'};
 const saturate=x=>Math.min(1,Math.max(0,x));
 function master(i){
   if(cache[i])return cache[i];
   const [name,n,scale,bytes]=meshes[i];
   const str=atob(bytes),buf=new Uint8Array(str.length);
   for(let j=0;j<str.length;j++)buf[j]=str.charCodeAt(j);
   const fg=new Int16Array(buf.buffer,0,n*8),p=new Float32Array(n*3),normal=new Float32Array(n*3),uv=new Float32Array(n*2);
   for(let j=0;j<n;j++){
     for(let t=0;t<3;t++){p[3*j+t]=fg[8*j+t]*scale/32767;normal[3*j+t]=fg[8*j+t+3]/32767}
     uv[2*j]=fg[8*j+6]*scale/32767;uv[2*j+1]=fg[8*j+7]*scale/32767
   }
   return cache[i]={name,n,p,normal,uv,idx:new Uint16Array(buf.buffer,n*16)}
 }
 // One polished material serves the linked Blender family. It respects the
 // normal matrix, including nonuniform scales and the unit of each UV island.
 const bronze=new T.MeshStandardMaterial({roughness:.58,metalness:.04,vertexColors:true});
 bronze.userData.islandLight=true;
 bronze.name='双莓银行 · 石、木、织物与拉丝铜';
 bronze.customProgramCacheKey=()=> 'BankHalls104/joinery-4';
 bronze.onBeforeCompile=sh=>{
    sh.uniforms.b104Dusk=nightMix;
    const vary='varying float b104Kind; varying vec3 b104Local; varying vec2 b104uv;\n';
    sh.vertexShader=vary+'attribute float bankFinish;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       b104Kind=bankFinish;
       b104uv=uv;
       #ifdef USE_INSTANCING
          b104Local=(instanceMatrix*vec4(position,1.)).xyz;
       #else
          b104Local=position;
       #endif`);
    sh.fragmentShader=vary+`
       uniform float b104Dusk;
       float speck104(vec2 p){
         vec3 u=fract(p.xyx*vec3(.1031,.1030,.0973));u+=dot(u,u.yzx+33.33);
         return fract((u.x+u.y)*u.z);
       }
       float grain104(vec2 p){
         vec2 ip=floor(p),f=fract(p);f=f*f*(3.-2.*f);
         return mix(mix(speck104(ip),speck104(ip+vec2(1,0)),f.x),mix(speck104(ip+vec2(0,1)),speck104(ip+1.),f.x),f.y);
       }
    `+sh.fragmentShader
    .replace('#include <color_fragment>',`
       #include <color_fragment>
       float bankID=floor(b104Kind+.5);
       vec3 localB=b104Local;
       vec2 bP=localB.xz+vec2(.43,.97)*localB.y;
       float bH=mod(localB.y+.001,4.8);
       float bCoarse=grain104(bP*2.13);
       float bFine=grain104(bP*61.7);
       float bMask=1.-smoothstep(.035,.13,length(fwidth(bP)));
       if(bankID==2.){
          float woodB=grain104(vec2(bP.x*4.36,bP.y*82.+sin(7.46*bP.x)+1.4*bCoarse));
          diffuseColor.rgb*=.91+.17*bCoarse+.28*bMask*(woodB-.5);
       }else if(bankID==3.){
          diffuseColor.rgb*=1.+.13*bMask*(grain104(vec2(b104uv.x*6.,b104uv.y*178.))-.5);
       }else if(bankID==4.||bankID==10.){
          diffuseColor.rgb*=.971+.06*bCoarse+.238*bMask*(bFine-.5);
       }else if(bankID==1.||bankID>=8.){
          float mica=grain104(bP*vec2(13.,36.)+.66*bCoarse);
          diffuseColor.rgb*=.921+.119*bCoarse+.041*mica+bMask*(bFine-.5)*.136;
          if(bankID==9.)diffuseColor.rgb*=1.-.23*smoothstep(.75,.81,bFine)*bMask;
          if(bankID>=8.){
             vec2 seam=abs(fract(bP*.735+.5)-.5);
             float aa=max(.0016,max(fwidth(bP.x),fwidth(bP.y)));
             float cut=1.-smoothstep(.001,.004+aa,min(seam.x,seam.y));
             diffuseColor.rgb*=1.-.33*cut*(1.-smoothstep(.013,.059,aa));
          }
       }
       if(bankID!=5. && bankID!=8. && bankID!=9. && bankID!=10.)
          diffuseColor.rgb*=.84+.16*smoothstep(.0,.34,bH);
    `)
    .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=(bankID==3.?.31:bankID==4.||bankID==10.?.85:bankID==8.?.38:.59)+.094*(bFine-.5);`)
    .replace('#include <metalnessmap_fragment>',`
       #include <metalnessmap_fragment>
       metalnessFactor=bankID==3.?.41:.023;`)
    .replace('#include <opaque_fragment>',`
       float bInterior=smoothstep(.13,1.4,4.8-bH);
       float bLamp=.617+.383*pow(.5+.5*cos(localB.x*.99)*cos(localB.z*1.42),2.);
       float bOuter=smoothstep(.0,1.,step(.5,abs(normal.y))*.39+.57);
       float bWarm=.059+b104Dusk*(.096+.562*bLamp);
       bWarm*=mix(.643,1.,bOuter);
       outgoingLight+=diffuseColor.rgb*bWarm*vec3(1.,.786,.557)*(.74+.26*bInterior);
       if(bankID==3.)outgoingLight+=vec3(.081,.077,.072)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
       if(bankID==5.)outgoingLight=diffuseColor.rgb*(1.03+1.77*b104Dusk);
       #include <opaque_fragment>`)
 };
 // FrontSide on closed solids draws only the first face through a pane.
 // Edge tint and the horizon reflection are evaluated in world space.
 const glazing=new T.ShaderMaterial({
    uniforms:{b104Night:nightMix},transparent:true,depthWrite:false,side:T.FrontSide,
    vertexShader:`attribute float bankFinish;varying vec3 pos104,normal104;varying float sand104,height104;
       void main(){
           vec4 p=vec4(position,1.);
           vec3 n=normal;
           #ifdef USE_INSTANCING
            p=instanceMatrix*p;
            mat3 q=mat3(instanceMatrix);
            n/=vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2]));
            n=q*n;
           #endif
           normal104=normalize(mat3(modelMatrix)*n);height104=p.y;sand104=bankFinish;
           p=modelMatrix*p;pos104=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
       }`,
    fragmentShader:`varying vec3 pos104,normal104;varying float sand104,height104;
       uniform float b104Night;
       void main(){
          vec3 view104=normalize(cameraPosition-pos104);
          vec3 n=normalize(normal104);
          float angle104=abs(dot(n,view104));
          float fresnel=.044+.956*pow(1.-angle104,4.);
          vec3 ray=reflect(-view104,n);
          float sky=smoothstep(-.14,.47,ray.y);
          float cloud=sin(15.*ray.x+sin(36.*ray.y))*sin(6.*ray.z+5.*ray.y);
          vec3 reflection=mix(vec3(.107,.225,.221),vec3(.38,.647,.812),sky);
          reflection+=vec3(.195,.21,.18)*smoothstep(.036,.998,cloud)*sky;
          reflection+=vec3(.42,.39,.31)*pow(max(0.,1.-abs(ray.y-.089)),13.);
          reflection+=vec3(.978,.839,.636)*pow(max(0.,dot(ray,normalize(vec3(-.57,.8,.36)))),89.);
          float lamp=pow(max(0.,cos(ray.x*17.+ray.z*10.)),21.)*pow(max(0.,1.-abs(ray.y-.21)),7.);
          reflection=mix(reflection,vec3(.035,.079,.118)+vec3(.94,.719,.452)*lamp,b104Night);
          float y=mod(height104,4.8);
          float frosted=step(6.5,sand104)*(1.-smoothstep(1.51,2.316,y));
          float lines=.5+.5*cos(y*169.);
          vec3 tint=mix(vec3(.19,.48,.523),reflection,.634+.366*fresnel);
          tint=mix(tint,vec3(.637,.772,.722),frosted*(.657+.116*lines));
          float far104=smoothstep(7.,28.,distance(cameraPosition,pos104));
          float alpha=min(.86,.162+.644*fresnel+frosted*.476+.113*sky+far104*.146);
          gl_FragColor=vec4(tint,alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 });
 glazing.name='低铁夹胶 / 渐变磨砂';
 const low=new T.MeshLambertMaterial({vertexColors:true});low.userData.islandLight=true;
 const dummy=new T.Object3D(),mat3=new T.Matrix3(),p0=new T.Vector3(),tint=new T.Color();
 function compose(row){
   dummy.position.fromArray(row,2);dummy.scale.fromArray(row,5);
   if(row.length===12)dummy.quaternion.fromArray(row,8).normalize();else dummy.quaternion.identity();
   dummy.updateMatrix();return dummy.matrix
 }
 function emit(group,g,m,name,num=0){
   const obj=num?new T.InstancedMesh(g,m,num):new T.Mesh(g,m);
   obj.name=name;obj.frustumCulled=true;obj.castShadow=m===bronze&&group.name.includes('skin');
   obj.receiveShadow=m===bronze;group.add(obj);return obj
 }
 function batch(b,stage){
   const group=new T.Group();group.name=b.title+' · '+stage;b.root.add(group);
   const byMesh=new Map(),single=[[],[]],far=stage==='far';
   for(const row of b.plan.parts[stage]){
      const kind=colours[row[1]][4],isPane=+(kind===6||kind===7),key=row[0]*2+isPane;
      if(!byMesh.has(key))byMesh.set(key,[]);
      byMesh.get(key).push(row)
   }
   for(const [key,rows] of byMesh){
      const pane=key%2;
      if(far||rows.length<9){single[pane].push(...rows);continue}
      const {name,n,p,normal,idx,uv}=master(rows[0][0]),g=new T.BufferGeometry();
      g.setIndex(new T.BufferAttribute(idx,1));g.setAttribute('position',new T.BufferAttribute(p,3));
      g.setAttribute('normal',new T.BufferAttribute(normal,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
      g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));
      const finish=new Float32Array(rows.length);
      g.setAttribute('bankFinish',new T.InstancedBufferAttribute(finish,1));
      const obj=emit(group,g,pane?glazing:bronze,name,rows.length);
      for(let j=0;j<rows.length;j++){
         const row=rows[j],c=colours[row[1]];obj.setMatrixAt(j,compose(row));
         obj.setColorAt(j,tint.setRGB(c[1],c[2],c[3]));finish[j]=c[4]
      }
      obj.computeBoundingSphere();
      const sibling=BankMeshes104.lite[rows[0][0]];
      if(sibling!==undefined&&stage[0]==='F'){
         const coarse=master(sibling),alt=new T.BufferGeometry();
         alt.setIndex(new T.BufferAttribute(coarse.idx,1));
         alt.setAttribute('position',new T.BufferAttribute(coarse.p,3));
         alt.setAttribute('normal',new T.BufferAttribute(coarse.normal,3));
         alt.setAttribute('uv',new T.BufferAttribute(coarse.uv,2));
         alt.setAttribute('color',new T.BufferAttribute(new Float32Array(coarse.n*3).fill(1),3));
         alt.setAttribute('bankFinish',g.attributes.bankFinish);
         obj.userData.bankRes=[g,alt]
      }
   }
   single.forEach((rows,pane)=>{
      if(!rows.length)return;
      let count=0,tri=0;
      for(const row of rows){const m=master(row[0]);count+=m.n;tri+=m.idx.length}
      const g=new T.BufferGeometry(),pos=new Float32Array(count*3),norm=new Float32Array(count*3),
        uv=new Float32Array(count*2),color=new Float32Array(count*3),finish=new Float32Array(count),
        index=count<65536?new Uint16Array(tri):new Uint32Array(tri);
      let k=0,t=0;
      for(const row of rows){
         const m=master(row[0]),mat=compose(row),c=colours[row[1]];
         mat3.getNormalMatrix(mat);uv.set(m.uv,2*k);
         for(let j=0;j<m.idx.length;j++)index[t++]=k+m.idx[j];
         for(let j=0;j<m.n;j++,k++){
            p0.fromArray(m.p,j*3).applyMatrix4(mat).toArray(pos,k*3);
            p0.fromArray(m.normal,j*3).applyNormalMatrix(mat3).toArray(norm,k*3);
            color[k*3]=c[1];color[k*3+1]=c[2];color[k*3+2]=c[3];finish[k]=c[4]
         }
      }
      for(const [name,a,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',color,3],['bankFinish',finish,1]])
         g.setAttribute(name,new T.BufferAttribute(a,n));
      g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere();
      emit(group,g,far?low:pane?glazing:bronze,stage+' · '+(pane?'夹层玻璃':'构件'))
   });
   if(stage!=='far')lettering(b,stage,group);
   if(stage[0]==='F')occlusion(b,+stage[1]-1,group);
   b.stages[stage]=group;
   return group
 }
 // Soft contact strips under actual physical furniture, with no added lights.
 const foot=new T.ShaderMaterial({transparent:true,depthWrite:false,
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 st;void main(){float q=dot(st*st,st*st);
     gl_FragColor=vec4(.057,.036,.02,.46*(1.-smoothstep(.059,1.23,q)));}`
 });
 function occlusion(b,n,group){
   const pos=[],uv=[],idx=[],h=b.plan.floors[n].y;
   for(const [x,z,w,d,a,lo,hi,kind] of b.plan.blocks){
      if(abs(lo-h)>.08||!['fixture','clerk','partition','shaft'].includes(kind))continue;
      const i=pos.length/3;
      for(const [s,t] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
         const u=s*(w*.58+.282),v=t*(d*.58+.282);
         pos.push(x+u*cos(a)+v*sin(a),h+.027,z-u*sin(a)+v*cos(a));uv.push(s,t)
      }
      idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);emit(group,g,foot,'实物接触影').renderOrder=-2
 }


 function lettering(b,stage,group){
   const entries=b.plan.signs.filter(it=>it[0]===stage);
   // The upper lift faces the solid end wall of the west suite.
   // Use that reveal for a directory, in the same atlas as the room signs.
   if(!b.variant&&(stage==='F2'||stage==='F3')){
      const i=stage==='F2'?1:2,f=b.plan.floors[i],r=f.rooms[3];
      const wall=r.z-r.d*.5-.087;
      entries.push([stage,b.plan.landings[i][0]-.16,f.y+1.884,wall,PI,3.68,1.486,'@landing',i,6]);
      entries.push([stage,r.x-1.374,f.y+1.884,wall,PI,3.667,1.486,i===1?'@coastline':'@hills',i,6])
   }
   if(!entries.length)return;
   const N=entries.length,cols=N>4?4:2,W=384,H=156,C=document.createElement('canvas');
   C.width=W*cols;C.height=H*Math.ceil(N/cols);
   const c=C.getContext('2d'),pos=[],uv=[],idx=[],tone=shades[b.variant];
   const texture=new T.CanvasTexture(C);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
   texture.name=b.title+' · '+stage+' 版面';
   function paint(j){
      const [,,,,,,,title,sub,mode]=entries[j];
      c.save();c.translate((j%cols)*W,Math.floor(j/cols)*H);
      c.beginPath();c.rect(0,0,W,H);c.clip();
      const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
      const disk=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()};
      const txt=(s,x,y,n,col,width,style='600')=>{
         c.font=style+' '+n+'px "PingFang SC","Microsoft YaHei",system-ui,sans-serif';
         c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,width)
      };
      const iv='#fff0c9',aqua='#a6ebd8';
      rect(0,0,W,H,mode===2?'#112f32':tone);
      if(title==='@landing'){
         const f=b.plan.floors[sub],line=sub===1?'资产规划　·　家庭储蓄':'董事会议　·　业务研修';
         rect(0,0,W,H,'#ad8852');rect(6,6,W-12,H-12,tone);
         rect(15,15,84,126,'#e7dabc');rect(112,76,246,1,'#bda573');
         txt((sub+1)+'F',57,64,51,tone,68,'600');txt('铜 穹',57,105,17,tone,58);
         txt(f.title,233,46,29,iv,239);
         txt(line,252,108,19,'#f2e7cd',208,'500');
         c.strokeStyle=aqua;c.lineCap='round';c.lineWidth=3;
         c.beginPath();c.moveTo(136,108);c.lineTo(116,108);c.moveTo(124,100);c.lineTo(116,108);c.lineTo(124,116);c.stroke()
      }else if(title==='@coastline'||title==='@hills'){
         const sea=title==='@coastline';
         rect(0,0,W,H,'#ad8852');rect(6,6,W-12,H-12,'#f3e5c8');
         c.beginPath();c.rect(14,14,W-28,H-28);c.clip();
         rect(14,14,W-28,H-28,sea?'#81a6a2':'#dac29a');
         disk(sea?264:110,sea?55:63,33,sea?'#ffe4a8':'#c16b41');
         for(let j=0;j<5;j++){
            c.fillStyle=(sea?['#699187','#366966','#e4d6aa','#165059','#0b4044']:
                               ['#bb976d','#d9b082','#718778','#38695a','#184642'])[j];
            c.beginPath();c.moveTo(0,H);
            for(let x=0;x<=386;x+=2){
               const v=sea?12*sin(x*.018+j)+6*cos(x*.047-j):17*cos(x*.029+j)+.34*Math.abs(x-244)-42;
               c.lineTo(x,66+j*15+v)
            }
            c.lineTo(W,H);c.closePath();c.fill()
         }
         if(sea){
            c.fillStyle='#fff0c7';c.beginPath();c.moveTo(109,56);c.lineTo(82,98);c.lineTo(109,98);c.fill();
            c.beginPath();c.moveTo(113,65);c.lineTo(135,98);c.lineTo(113,98);c.fill();rect(82,101,55,4,iv)
         }
      }else if(mode===2){
         const q=b.ticket;
         txt(q?q.no:'叫号',78,64,58,iv,139);
         txt(q?(q.called?'请到 '+(q.window+1)+' 号柜台':'前方 '+q.ahead+' 位'):'请先取号',260,64,41,aqua,216);
         rect(18,102,348,2,'#b79864');
         txt(q?labelOf[q.service]+'　/　'+(q.called?'请办理':'请稍候'):'自助业务免排队',192,125,24,iv,329,'500')
      }else if(mode===3){
         rect(8,8,368,140,'#e3eddb');rect(8,8,368,29,tone);
         txt('T W I N   B E R R Y',192,21,16,iv,212);
         txt(title,192,76,44,tone,310);
         rect(66,108,252,28,tone);txt('触  摸  办  理',192,123,19,iv,211)
      }else if(title==='@botany'){
         rect(0,0,W,H,'#e1d7b3');disk(74,64,46,'#bf674b');
         c.lineCap='round';
         for(let k=0;k<5;k++){
           const x=108+k*51,z=(k%2)*24+j%9;
           c.strokeStyle=tone;c.lineWidth=2.87;
           c.beginPath();c.moveTo(x-35,H);c.quadraticCurveTo(x+9,99,x,z);c.stroke();
           for(let t=0;t<7;t++){
              const right=t%2?1:-1;
              c.beginPath();c.ellipse(x+right*14-t*1.84,z+12+t*17,20,6,-.62*right,0,2*PI);
              c.fillStyle=right>0?tone:'#668470';c.fill()
           }
         }
      }else if(title==='@sail'){
         rect(0,0,W,H,'#194457');disk(301,42,31,'#fad8a9');
         for(let i=0;i<9;i++){
            c.beginPath();c.moveTo(0,92+i*8);c.bezierCurveTo(80,38+i*9,176,148+i*7,384,87+i*10);
            c.strokeStyle=i%2?'#539798':'#345d6a';c.lineWidth=5;c.stroke()
         }
         for(let k=0;k<3;k++){
            const x=89+71*k,y=112-k*8;
            c.fillStyle=k===1?'#dd7953':'#eed3a8';
            c.beginPath();c.moveTo(x,y);c.lineTo(x-4,19+k*17);c.lineTo(x-42+4*k,y);c.closePath();c.fill();
            rect(x-53,y+6,62,4,iv)
         }
      }else if(mode===4&&title==='@art'){
         // Stone-cut seascape in three palettes. The ridgeline and island
         // silhouettes change between the bank's private rooms.
         const offset=b.variant*13+j*2.74;
         rect(0,0,W,H,'#efe1bd');disk(78+offset*3%207,49,28,'#d47d53');
         for(let k=0;k<5;k++){
           c.beginPath();c.moveTo(0,H);
           for(let x=0;x<=W;x+=3)c.lineTo(x,72+k*17+(16-k*2)*sin(x*.019+offset+k)+6*cos(x*.056+offset));
           c.lineTo(W,H);c.fillStyle=['#b0bf9c','#709e8d','#487978',tone,'#1c4443'][k];c.fill()
         }
         for(let i=0;i<14;i++)rect((i*73+offset)%357,117+i*17%33,8+(i*5)%28,1.52,iv)
      }else if(mode===4){
         txt(title==='@class'?'岛币小讲堂':b.brief||'本季服务会议',192,35,32,iv,330);
         for(let i=0;i<6;i++){
            const h=17+((i*23+17)%55);
            rect(48+50*i,137-h,31,h,i===5?'#eab57d':'#71c9b6')
         }
         rect(25,138,334,2,iv)
      }else{
         c.strokeStyle='#d3ad73';c.lineWidth=2;c.strokeRect(9,9,W-18,H-18);
         if(mode===1){
            for(const s of [-1,1]){
               c.beginPath();c.ellipse(49+s*9,71,12,28,.29*s,0,2*PI);
               c.lineWidth=4;c.strokeStyle=iv;c.stroke()
            }
         }
         txt(title==='@site'?b.title:title,mode===1?221:192,63,mode===1?55:54,iv,mode===1?282:347);
         txt(sub,192,117,22,'#ead3a1',322,'500')
      }
      c.restore();texture.needsUpdate=true
   }
   entries.forEach((e,j)=>{
      const [,x,y,z,a,w,h,title]=e;
      const off=pos.length/3;
      for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          pos.push(x+cos(a)*s*w/2,y+t*h/2,z-sin(a)*s*w/2);
          uv.push(((j%cols+.5)*W+s*(W*.5-3))/C.width,1-((Math.floor(j/cols)+.5)*H-t*(H*.5-3))/C.height)
      }
      idx.push(off,off+1,off+2,off,off+2,off+3);paint(j);
      if(title==='@queue')b.drawQueue=()=>paint(j);
      if(title==='@brief')b.drawBrief=()=>paint(j)
   });
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);
   const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});m.userData.b104Private=true;
   emit(group,g,m,'引导牌、叫号与厅内版画')
 }
 function drop(b,key){
   const group=b.stages[key];if(!group)return;
   group.traverse(o=>{
      if(!o.isMesh)return;
      if(o.isInstancedMesh)o.dispose();
      if(o.userData.bankRes)for(const geom of o.userData.bankRes)geom.dispose();
      else o.geometry.dispose();
      if(o.material.userData.b104Private){o.material.map.dispose();o.material.dispose()}
   });
   if(key==='F1')b.drawQueue=null;
   if(key[0]==='F'&&key[1]!=='1')b.drawBrief=null;
   group.removeFromParent();delete b.stages[key]
 }
 // Only the active site is furnished. A facing exterior, an adjacent open
 // gallery, a remote camera or a companion inside the hall keeps it alive.
 function update(camera,q=2){
   const eye=camera.position,peer=state.peer;
   for(const b of sites){
      const r=hypot(eye.x-b.x,eye.z-b.z,(eye.y-b.y)*.77);
      const framed=r*max(.134,min(1,(camera.fov||60)/58));
      const dist=min(framed,hypot(P.x-b.x,P.z-b.z,P.y-b.y));
      const outside=dist>[112,143,184][Math.min(2,q)]+(b.stages.skin?10:0);
      const interior=dist<[49,61,74][Math.min(2,q)]||
           (peer&&dist<105&&hypot(peer.x-b.x,peer.z-b.z)<28);
      const far=b.stages.far;
      far.visible=outside;
      if(outside){
        if(b.stages.skin){
           b.stages.skin.visible=false;
           for(const k in b.stages)if(k!=='far')drop(b,k)
        }
        continue
      }
      for(const k of ['skin','door-1','door1'])if(!b.stages[k])batch(b,k);
      if(interior){
         for(let i=1;i<=b.plan.floors.length;i++)if(!b.stages['F'+i])batch(b,'F'+i)
      }else if(dist>92){
         for(let i=1;i<=b.plan.floors.length;i++)drop(b,'F'+i)
      }
      if(b.stages.F1){
        for(let i=0;i<b.plan.floors.length;i++){
           const stage=b.stages['F'+(i+1)];
           if(!stage)continue;
           const h=b.floors[i].y+1.59;
           const close=(abs(eye.y-h)<3.25&&r<38)||(peer&&abs(peer.y+1.59-h)<1.63&&hypot(peer.x-b.x,peer.z-b.z)<27);
           const fine=close&&(q>0||r<23);
           const sty=fine?0:1;
           if(stage.userData.bankLevel!==sty){
             for(const o of stage.children)if(o.userData.bankRes)o.geometry=o.userData.bankRes[sty];
             stage.userData.bankLevel=sty
           }
        }
      }
      const opening=actor=>{
          if(!actor||abs(actor.y-b.y) > 2.71)return 0;
          const dx=actor.x-b.x,dz=actor.z-b.z,u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c-b.plan.depth/2;
          return saturate((6.12-abs(v))/3.92)*saturate((5.38-abs(u))/2.619)
      };
      // Distance-driven slide has no unpowered wall, even at sprint speed.
      const t=max(opening(P),opening(peer)),width=2.451*t*t*(3-2*t);
      for(const side of [-1,1])b.stages['door'+side].position.x=width*side
   }
 }
 function moveStaff(t){
   if(typeof Crowd10==='undefined'||!Crowd10.reserve103)return;
   const duty=[];
   for(const b of sites){
     if(!b.stages.F1||abs(P.y-b.y-.06)>4.62)continue;
     for(const a of b.staff){
        a.d=hypot(P.x-a.x,P.z-a.z);
        if(a.d<25.5)duty.push(a)
     }
   }
   duty.sort((a,b)=>a.d-b.d);const crew=duty.slice(0,3);
   const free=new Set([0,1,2]);
   for(const a of crew){
      a.rig=clerks.findIndex(obj=>obj.anchor===a);free.delete(a.rig)
   }
   for(const i of free)if(clerks[i]){clerks[i].anchor=null;clerks[i].root.visible=false}
   for(const a of crew){
     const i=a.rig<0?free.values().next().value:a.rig;free.delete(i);
     if(!clerks[i]){
       const rig=Crowd10.reserve103(['host','coach','guide'][i]);scene.add(rig.root);clerks[i]=rig;
       Crowd10.assign103(rig,'ISLAND BANK');rig.root.userData.desk103='ISLAND BANK'
     }
     const obj=clerks[i];
     if(obj.anchor!==a){obj.anchor=a;obj.identify?.(421+a.no*37)}
     obj.root.visible=true;obj.root.position.set(a.x,a.y,a.z);obj.root.rotation.y=a.angle;
     obj.pose(t,0,a.d<5.6&&(t+2.53*i)%20<1.246,'',0,a.d<3.9&&!!state.modal);
     Crowd10.attend103(obj,t)
   }
 }
 function wealth(b,service='home'){
   if(typeof Wealth104!=='undefined'&&typeof Wealth104.open==='function')return Wealth104.open({id:b.id,service});
   return Life9.service('bank')
 }
 function choose(b,note,keys,fn){
   Trips.pick(b.title,note,keys.map(k=>[labelOf[k],b.plan.tellers.some(a=>a.service===k)?'柜面业务':'账户服务',()=>fn(k)]))
 }
 function guide(b,n){
   Trips.pick(b.title,'从正门入内，'+['左前方取号，中庭尽头是柜台，后排左侧有电梯和楼梯。','左侧取号，右侧休息，尽头右侧是楼梯和电梯。','右侧取号后往右走到柜台，电梯在大厅尽头，步梯在其左侧。'][b.variant],[
     ...b.plan.floors.map((f,j)=>[(j+1)+'F　'+f.title,f.rooms.filter(r=>r.kind!=='hall').map(r=>r.title).join('、'),()=>toast((j+1)+'F · '+f.title+'　'+(j===n?'您在本层':'请到候梯厅选层或走楼梯'),3.5),j===n]),
     ['账户服务','查询、存取、定存或转账',()=>wealth(b)]
   ])
 }
 function issue(b,service){
    if(b.ticket)return showTicket(b);
    const index=b.plan.tellers.findIndex(a=>a.service===service);
    if(index<0)return wealth(b,service);
    const no=['A','M','C'][b.variant]+String(b.next++).padStart(3,'0');
    b.ticket={no,service,window:index,ahead:1,called:false,time:0};
    b.form='';b.drawQueue?.();toast(no+'　'+labelOf[service]+' · 前方 1 位，请留意叫号屏。',3.7)
 }
 function showTicket(b){
    const t=b.ticket;
    if(t){
      Trips.pick(t.no+'　'+labelOf[t.service],t.called?'请至 '+(t.window+1)+' 号柜台办理。':'当前还有一位顾客，请在等候区稍候。',[
         ['保留号码','可在等候位就座',()=>{}],
         ['取消排队','本次取号作废',()=>{b.ticket=null;b.drawQueue?.();toast('已取消排队。')}]
      ]);return
    }
    const keys=b.plan.tellers.map(a=>a.service);
    if(b.form&&keys.includes(b.form))keys.unshift(...keys.splice(keys.indexOf(b.form),1));
    choose(b,b.form?'已填好「'+labelOf[b.form]+'」业务单，请确认取号。':'选业务取号，等叫号屏显示窗口后前往柜台。自助银行可直接使用。',keys,key=>issue(b,key))
 }
 function desk(b,a){
   const t=b.ticket;
   if(!t){
      Trips.pick(a.title+'柜台','柜面请先取号。免排队的业务可在大厅自助终端办理。',[
        ['取'+labelOf[a.key]+'号码','从本窗口补取号码',()=>issue(b,a.key)],
        ['综合账户服务','查看现有账户和收支',()=>wealth(b)]
      ]);return
   }
   if(t.service!==a.key||!t.called)return showTicket(b);
   b.ticket=null;b.drawQueue?.();return wealth(b,t.service)
 }
 function seat(b,a){
    const yaw=-a.angle,eye=b.point(a.u+.511*cos(a.localAngle)+.934*sin(a.localAngle),a.h+1.293,a.v-.511*sin(a.localAngle)+.934*cos(a.localAngle));
    const s={kind:'rest9',title:b.title+' · 休息',pad:true,exit:{...P},buttons:[
        ['KeyE','起身',()=>Trips.leave(true),'main'],['Space','拍照',()=>Trips.snapshot(b.title)]]};
    s.tick=(dt,j)=>{
       s.pan+=j.h*dt;s.tilt=max(-.96,min(1.04,s.tilt+j.v*dt));
       const q=b.ticket;
       Trips.status(q?q.no+(q.called?' · 请到 '+(q.window+1)+' 号柜台':' · 等待叫号'):s.title,'拖动环顾 · 按 E 起身')
    };
    s.lens=t=>Trips.camera(eye.x,eye.y+.003*sin(t*1.45),eye.z,yaw+s.pan,-.091+s.tilt,62);
    Trips.begin(s)
 }
 function use(b,a){
   switch(a.task){
     case 'service':return wealth(b,a.key);
     case 'ticket':return showTicket(b);
     case 'guide':return guide(b,a.level);
     case 'seat':return seat(b,a);
     case 'counter':return desk(b,a);
     case 'form':return choose(b,'填写柜面业务单。到取号机确认业务，金额在办理时填写。',b.plan.tellers.map(t=>t.service),key=>{
         b.form=key;toast('已填好「'+labelOf[key]+'」业务单，请到取号机确认。')
     });
     case 'wash':return Trips.pick('洗手间','感应洗手台',[
         ['洗手','取用洗手液、冲净双手',()=>{toast('已洗净双手，旁边有擦手纸。')}],
         ['抽取擦手纸','抽取一张擦手纸',()=>toast('双手擦干了。')]
     ]);
     case 'tea':return Trips.pick(a.title,'坐下来歇一会儿。茶水由网点免费提供。',[
         ['桂花乌龙','一壶温热的茶',()=>toast('乌龙茶有一丝桂花香。')],
         ['双莓冰饮','草莓与蓝莓的味道',()=>toast('杯沿挂着细小的水珠。')]
     ]);
     case 'brief':return Trips.pick(a.title,'选择投影主题，抬头查看前方屏幕。',[
         ...['本季服务会议','营业厅排班','客户接待培训'].map(text=>[text,'切换投影',()=>{b.brief=text;b.drawBrief?.()}]),
         ['我的账单','在个人面板查看最近收支',()=>wealth(b,'statement')]
     ]);
     case 'learn':return Trips.pick('岛币小讲堂','在岛上建店前，哪一项可以直接支付建造费用？',[
         ['钱包余额','在建造时使用',()=>toast('答对了。在银行取到钱包后即可使用。')],
         ['定期存款','查看定存状态',()=>wealth(b,'save')],
         ['活期余额','去看看取款页面',()=>wealth(b,'withdraw')]
     ]);
     case 'lift':return Trips.pick(b.title+' · 电梯','当前在 '+(a.level+1)+'F。',b.plan.floors.map((f,j)=>[
       (j+1)+'F　'+f.title,f.rooms.filter(r=>r.kind!=='hall').map(r=>r.title).join('、'),
       ()=>j===a.level?guide(b,j):Lift10.ride({id:b.id,title:b.title,stops:b.stops,from:a.level+1,to:j+1,
          depth:1.66,half:1.021,clearance:5.02,slack:1.06,labels:b.plan.floors.map((r,k)=>(k+1)+'F')}),j===a.level
     ]))
   }
 }
 function tick(t,dt){
    for(const b of sites){
       const q=b.ticket;
       if(!q)continue;
       if(hypot(P.x-b.x,P.z-b.z)>66){b.ticket=null;b.drawQueue?.();continue}
       if(q.called)continue;
       q.time+=dt;if(q.time<5.6)continue;
       q.ahead=0;q.called=true;b.drawQueue?.();
       if(!state.modal){chime();toast(b.title+'　'+q.no+' 请到 '+(q.window+1)+' 号柜台办理。',4.2)}
    }
    moveStaff(t)
 }
 function install(site){
    const {id,title,x,y,z,angle=0,variant=0}=site;
    if(!id||![x,y,z,angle].every(Number.isFinite)||!plans[variant])throw Error('银行地块参数无效');
    if(byId.has(id))return byId.get(id);
    const c=cos(angle),s=sin(angle),plan=plans[variant],root=new T.Group();
    const b={id,x,z,y,angle,variant,c,s,root,title:title||fallback[variant],plan,stages:{},actions:[],staff:[],stops:[],ticket:null,next:1,form:'',brief:''};
    b.point=(u,h,v)=>({x:x+c*u+s*v,y:y+.06+h,z:z-s*u+c*v});
    const pos=b.point(plan.arrival[0],0,plan.arrival[1]);
    b.destination={id,name:b.title,category:'银行',region:site.region||['百川商务区','晴川东岸','珊瑚航海城'][variant],
       ...pos,y:y+(variant===1?.058:0),yaw:-angle,pitch:-.045,description:styles[variant]+' · '+plan.floors.map(f=>f.title).join('、'),
       levels:plan.floors.length};
    b.stops=plan.landings.map(([u,h,v])=>({...b.point(u,h,v),yaw:PI-angle,pitch:-.046}));
    b.floors=plan.floors.map((f,j)=>({...f,y:y+.06+f.y,landing:b.stops[j],rooms:f.rooms.map(r=>({...r,world:b.point(r.x,f.y,r.z)}))}));
    const roofs=new Map();
    for(const [thickness,...corners] of plan.covers){
       if(!roofs.has(thickness))roofs.set(thickness,Skins10.create(x,y+.06,z,thickness));
       roofs.get(thickness)(...corners.map(([u,h,v])=>[c*u+s*v,h,-s*u+c*v]))
    }
    for(const [u,v,w,d,a,lo,hi,k] of plan.blocks){
       const p=b.point(u,lo,v);block(p.x,p.z,w,d,(a+angle)*180/PI,p.y,y+.06+hi,k)
    }
    for(const [u,h,v,a,task,title,key,r] of plan.actions){
       const p=b.point(u,h,v),level=Math.round(h/4.8);
       const item={...p,u,h,v,localAngle:a,angle:angle+a,task,title,key,level,r};
       item.label=(task==='counter'?'柜台 · ':'')+title;
       item.action=R8.action(p.x,p.y,p.z,r,item.label,()=>use(b,item),()=>abs(P.y-p.y)<.81,.85);
       item.action.reach10=Interaction10.access;b.actions.push(item)
    }
    plan.clerks.forEach(([u,h,v,a],j)=>b.staff.push({...b.point(u,h,v),angle:angle+a,no:variant*5+j}));
    root.name=b.title;root.position.set(x,y+.06,z);root.rotation.y=angle;scene.add(root);
    sites.push(b);byId.set(id,b);batch(b,'far');
    if(sites.length===1){detailCallbacks.push(update);Trips.handlers.push(tick)}
    return b
 }
 const destinations=()=>sites.map(b=>b.destination);
 return {install,sites,byId,destinations,plans,update}
})();
