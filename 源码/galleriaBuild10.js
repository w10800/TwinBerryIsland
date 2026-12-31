// All dimensions here share the survey in galleriaDesign10. The expensive
// joinery is constructed only for nearby galleries and can be discarded
// without changing a door, a shop's stock, a ride, or an interaction.
const GalleriaBuild10=(()=>{
 'use strict';
 const {min,max,abs,round,ceil,floor,hypot,cos,sin,PI,sqrt}=Math;
 const {frame,head,pitch,deck,len,letter,hexColour}=GalleriaDesign10;
 const {plain,travertine:stone,oak,wool,brushed:brass,softGlass:glass,shadedGlass:smoke,luminous:lit,hash}=R8;
 const gold=0xffdfad,opal=0xdafeff,graphite=0x28353c;
 const sides=[-1,1],tau=PI*2;
 const {lobby}=GalleriaFinish10;
 // Indirect warm light on the floors below the glazed roof. One compiled
 // shader per finish, shared across every wing, including the evening.
 const litMaterials=new Map();
 function illuminate(g){
   g.traverse(o=>{
     const src=o.material;
     if(!o.isMesh||!src?.isMeshPhongMaterial||src.userData?.hasShopFill||src.userData?.galleryFill||src.transparent)return;
     if(!litMaterials.has(src)){
       const m=src.clone(),basic=src.onBeforeCompile;
       m.customProgramCacheKey=()=>src.customProgramCacheKey()+'/galleria/indirect1';
       m.userData.islandLight=true;m.userData.galleryFill=true;
       m.onBeforeCompile=(sh,r)=>{
          basic.call(src,sh,r);sh.uniforms.galleryNight=nightMix;
          sh.fragmentShader='uniform float galleryNight;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
             vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
             float bouncedLight=.32+.31*galleryNight;
             float uplift=.79+.19*abs(n.y);
             vec3 coveLight=diffuseColor.rgb*(vec3(1.,.865,.71)*bouncedLight*uplift);
             outgoingLight=max(outgoingLight,coveLight)+diffuseColor.rgb*(.084+.044*galleryNight);
             #include <opaque_fragment>`)
       };
       litMaterials.set(src,m)
     }
     o.material=litMaterials.get(src)
   })
 }
 function plaque(g,o,x,y,z,text,en,w,a=0){
    const p=R8.plaque(g,x,y,z,text,en,w,a,{bg:hexColour(o.style.ink),rim:hexColour(o.style.metal),ink:'#fff1d8'});
    return p
 }
 function quad(m,p,q,lo,hi,c,mat=plain){
    m.face([p[0],lo,p[1]],[q[0],lo,q[1]],[q[0],hi,q[1]],[p[0],hi,p[1]],c,mat)
 }
 function bands(m,a,y,outer,inner,colour,mat=plain){
    const scaled=(p,w)=>[p[0]+(p[0]-a.x)*w/a.rx,y,p[1]+(p[1]-a.z)*w/a.rz];
    for(let i=0;i<a.path.length;i++){
       const p=a.path[i],q=a.path[(i+1)%a.path.length];
       m.face(scaled(p,inner),scaled(q,inner),scaled(q,outer),scaled(p,outer),colour,mat)
    }
 }
 function floorplates(o,g,m){
    const {stone:wall,metal,accent,ink,light}=o.style;
    for(const plate of o.plates){
       const {y,k,points,tris}=plate;
       const finish=k?lobby:GalleriaFinish10.inlay(o);
       const h=(id,v)=>[points[id][0],v,points[id][1]];
       for(const [a,b,c] of tris){
         m.face(h(a,y),h(c,y),h(b,y),h(a,y),k===o.levels?wall:k%2?0xe1d6c3:0xf1e8dc,finish);
         m.face(h(a,y-deck),h(b,y-deck),h(c,y-deck),h(a,y-deck),k?0xf7efdf:wall,plain)
       }
       for(const a of plate.cuts){
          const slot=a.shape==='slot';
          for(const [p,q] of (slot||k===o.levels?a.path.map((p,i)=>[p,a.path[(i+1)%a.path.length]]):a.rails)){
            quad(m,p,q,y-deck,y,slot?ink:metal,brass);
            if(slot)continue;
            quad(m,p,q,y-deck-.33,y-deck,wall,stone);
            quad(m,p,q,y-deck-.42,y-deck-.33,light,lit);
            if(k===o.levels)continue;
            quad(m,p,q,y,y+.18,ink,brass);
            quad(m,p,q,y+.18,y+1.182,0x9edbdc,glass);
            quad(m,p,q,y+1.182,y+1.231,metal,brass);
            quad(m,p,q,y+1.064,y+1.093,light,lit);
            m.face([p[0],y+1.232,p[1]],[q[0],y+1.232,q[1]],[q[0]+(q[0]-a.x)*.121/a.rx,y+1.232,q[1]+(q[1]-a.z)*.121/a.rz],[p[0]+(p[0]-a.x)*.121/a.rx,y+1.232,p[1]+(p[1]-a.z)*.121/a.rz],metal,brass)
          }
          if(slot)continue;
          bands(m,a,y-deck-.42,.62,-.013,wall,plain);
          bands(m,a,y-deck-.35,1.95,1.75,light,lit);
          if(k===o.levels)continue;
          bands(m,a,y+.011,.3,0,metal,brass);
          bands(m,a,y+.011,.94,.37,accent,plain);
          bands(m,a,y+.011,1.09,1.02,metal,brass);

       }
    }
    for(const a of o.holes){
       bands(m,a,.017,.31,0,metal,brass);
       bands(m,a,.017,-.18,-.31,accent,plain);
       bands(m,a,.017,.58,.47,ink,brass);
    }
 }
 // A common family of wayfinding signs, with local emblems and actual
 // public floor names. The front and the interior read the same directory.
 function emblem(p,o,x,y,size){
    const i=o.town.index,n=[2,5,3,8,6,3,4,2,4,5,6,8,3,12,4,10,5,1,7,6,3,3,4,8,6,7,4,4][i];
    p.save();p.translate(x,y);p.scale(size,size);p.lineWidth=.043;
    p.strokeStyle='#ffebbb';p.lineJoin='round';p.fillStyle='#f7db9e';
    if(o.leaf){
       for(let j=0;j<2;j++){
          p.rotate(PI);
          p.beginPath();p.moveTo(-.88,0);p.bezierCurveTo(-.21,-1.11,.84,-.97,.82,-.147);
          p.bezierCurveTo(.447,-.688,-.34,-.331,-.88,0);p.fill();
          p.beginPath();p.ellipse(.453,-.599,.043,.043,0,0,tau);p.stroke()
       }
    }else for(let j=0;j<n;j++){
       p.rotate(tau/n);p.beginPath();
       p.moveTo(-.29,-.31);
       if(i%4===0||i%4===2){
          p.lineTo(0,-.93);p.lineTo(.274,-.31);p.lineTo(0,-.081)
       }else{
          p.bezierCurveTo(-.119,-.748,.399,-.804,.049,-.917);
          p.bezierCurveTo(.696,-.214,.338,-.183,0,-.092)
       }
       p.closePath();p.stroke()
    }
    p.restore()
 }
 function logotype(g,o,p,angle){
    const s=o.style;
    const logo=R8.plaque(g,...p,s.name,s.en,10.392,angle,{pixels:126,drawing:'front/'+o.key,
       paint:(p,w,h)=>{
          const glyphs=Array.from(s.name),wide=glyphs.length*75;
          const x=w*.5-wide*.5+49;
          emblem(p,o,x-45,h*.5,54);
          p.fillStyle='#fffae9';p.textBaseline='middle';p.textAlign='center';
          p.font='600 58px "Songti SC",serif';
          glyphs.forEach((c,i)=>p.fillText(c,x+41+i*75,49));
          p.fillStyle=hexColour(s.light);p.font='600 18px Georgia,serif';
          const label=[...s.en].join(' ');
          p.fillText(label,x+wide*.5,99,wide);
          p.fillStyle='#d8b679';
          for(const i of [-1,1])p.fillRect(w*.5+i*(wide*.5+115)-32,63,64,2)
       }});
    logo.scale.y=.882
 }
 function welcome(g,o,x,y,z,side){
    const mall=o.town.mall,s=o.style,ink=hexColour(s.ink),gold=hexColour(s.metal),label=side>0?'楼层导览':'步行指南';
    // This is the standard first-frame directory format in signPaper10.
    const card=R8.plaque(g,x,y,z,mall.title,'',1.793,PI,{pixels:552,drawing:'entrance/'+o.key+'/'+side,
       paint:(p,w,h)=>{
          p.scale(1,h/1100);
          const grad=p.createLinearGradient(0,0,w,1100);
          grad.addColorStop(0,ink);grad.addColorStop(.59,'#142423');grad.addColorStop(1,ink);
          p.fillStyle=grad;p.fillRect(0,0,w,1100);
          p.strokeStyle=gold;p.lineWidth=3;p.strokeRect(12,12,w-24,1076);
          const text=(a,x,y,size,c)=>{
             p.fillStyle=c;p.font='600 '+size+'px "PingFang SC",sans-serif';
             p.textAlign='left';p.textBaseline='middle';p.fillText(a,x,y,w-x-43)
          };
          text(label,49,101,69,'#ffe4ab');emblem(p,o,659,110,58);
          text(side>0?'FLOOR  GUIDE     /     '+letter(o.index):'WAYFINDING     /     '+s.en,53,193,29,hexColour(s.light));
          const floors=o.programme;
          const rows=side>0?floors.map((f,i)=>[(i+1)+'F',i===2?'过街天桥':f[2]]):[
             ['1F','商店 · 观景电梯'],['2F','中庭 · '+mall.market.name],['3F','连桥 · 过街'],
             ...(mall.passage?[['B1','地下展廊']]:[])];
          for(const [i,[floor,name]] of rows.entries()){
             const y=318+i*134;
             p.fillStyle=gold;p.fillRect(52,y-63,660,2);
             text(floor,51,y,48,'#f9ce92');text(name,173,y,51,'#fffbf0')
          }
          p.fillStyle=gold;p.fillRect(52,929,660,2);
          text(side>0?'进门按 E 查看店铺':'按 M 搜索「'+mall.title+'」',52,1007,39,hexColour(s.light))
       }});
    card.scale.y=1100/552;card.name=mall.title+' · '+label
 }
 // Art vitrines occupy the shallow exterior return behind a shop. The
 // high street still leads to the real entrance, marked by a canopy.
 function showcase(m,s,at,wall,v,sign,w,sequence,role){
    const ink=s.ink,gold=s.metal,litEdge=s.light,accent=s.accent;
    const cream=0xffefcb;
    const p=(x,y,z)=>at(wall+sign*z,3.032+y,v-sign*x);
    const strip=(a,b,width,color,mat=brass)=>{
       const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy);
       if(l<.00001)return;
       const X=-dy*width*.5/l,Y=dx*width*.5/l;
       const edge=(a,k)=>p(a[0]+X*k,a[1]+Y*k,a[2]);
       m.face(edge(a,1),edge(a,-1),edge(b,-1),edge(b,1),color,mat)
    };
    const wallPanel=(x,y,a,b,d,color,mat)=>m.face(p(x-a,y-b,d),p(x+a,y-b,d),p(x+a,y+b,d),p(x-a,y+b,d),color,mat);
    const r=w*.5-.28;
    if(r<.71)return;
    const light=(sequence%4===2);
    wallPanel(0,0,r+.03,2.57,.151,light?0xd8c6ad:ink,light?stone:plain);
    for(const k of sides){
       wallPanel(0,2.47*k,r,.037,.165,gold,brass);
       wallPanel(0,2.367*k,r,.014,.168,litEdge,lit);
       wallPanel(r*k,0,.048,2.54,.173,gold,brass)
    }
    if(sequence%3===0){
       // Narrow fluted stone and metal bays let the larger artworks breathe.
       const n=max(7,round(w/.334));
       for(let j=0;j<n;j++){
          const x=(j-(n-1)*.5)*(2*r/n);
          const a=.092+.062*cos(j*.56+sequence);
          m.face(p(x-a,-2.331,.198),p(x,-2.331,.333),p(x,2.331,.333),p(x-a,2.331,.198),
             j%5===0?gold:light?s.stone:accent,j%5===0?brass:stone);
          wallPanel(x,0,.013,2.326,.337,litEdge,lit)
       }
       return
    }
    const motif=role==='luxury'?0:role==='tech'||role==='play'?1:role==='fashion'||role==='culture'?2:3;
    const radius=min(1.736,r*.717);
    const circle=(i,n,h,d)=>[radius*cos(i*tau/n)*h,radius*sin(i*tau/n)*h,d];
    for(let i=0;i<28;i++){
       strip(circle(i,28,1.164,.213),circle(i+1,28,1.164,.213),.039,light?ink:gold);
       if(i%7!==0)strip(circle(i,28,1.106,.22),circle(i+1,28,1.106,.22),.012,cream,lit)
    }
    if(motif===0){
       const points=[[-.896,.272],[-.562,.676],[.562,.676],[.896,.272],[0,-.787]];
       const a=points.map(([x,y])=>[x*radius,y*radius,.258]);
       for(let i=0;i<5;i++){
          const b=a[i],c=a[(i+1)%5];
          m.face(p(...b),p(...c),p(.061,.249,.351),p(...b),[s.glass,gold,cream,accent,s.metal][i],brass);
          strip(b,c,.048,cream,lit)
       }
    }else if(motif===1){
       for(let i=0;i<12;i++){
          const size=i%3?.723:.554;
          strip(circle(i,12,.888,.254),circle(i,12,size,.254),i%3?.042:.089,light?ink:cream);
       }
       strip([0,0,.301],circle(2,12,.741,.301),.094,cream,lit);
       strip([0,0,.305],circle(5,12,.534,.305),.117,light?ink:gold)
    }else if(motif===2){
       const c=p(0,-.545*radius,.337);
       for(let j=-5;j<=5;j++){
          const a=j*.223;
          const q=t=>p(1.078*radius*sin(a+t),radius*(1.174*cos(a+t)-.417),.233);
          const d=p(radius*.811*sin(a),radius*(.926*cos(a)-.51),.318);
          m.face(c,q(-.107),q(.107),d,j%2===0?gold:s.glass,brass);
          m.face(d,q(.107),q(.182),c,j%2===0?accent:cream,plain)
       }
    }else{
       for(let j=0;j<4;j++){
          const u=(i,b)=>[r*(i/5-1)*.978,radius*(.17*cos(.51*i+.68*j+sequence)+.237*j-.543+b),.313-.037*j];
          for(let i=0;i<10;i++){
             m.face(p(...u(i,0)),p(...u(i+1,0)),p(...u(i+1,.169)),p(...u(i,.169)),
                 [accent,s.glass,gold,s.stone][j],j===2?brass:plain);
             strip(u(i,.17),u(i+1,.17),.027,litEdge,lit)
          }
       }
    }
 }
 function portal(o,g,m,far){
    const s=o.style;
    for(const c of o.units){
       const x=c.x-o.x,z=c.z-o.z,Y=-head;
       const w=c.rx,d=c.rz;
       m.panel(x,Y-.25,z,2*w,.5,2*d,s.stone,far?plain:lobby);
       if(c.garden){
          if(c.support){
             const X=c.pavilion.x-o.x,Z=c.pavilion.z-o.z;
             m.disc(X,Y*.5,Z,.448,head,0xdacdb4,stone,12);
             if(!far)for(let j=0;j<7;j++){
                const a=j*tau/7;
                m.pole([X,Y+3.81,Z],[X+4.144*sin(a),-.41,Z+4.144*cos(a)],.173,s.stone,brass,7)
             }
          }
          continue
       }
       if(far){
          m.panel(x,Y*.5,z,2*w-2.61,head-1,2*d-2.51,s.ink,plain);continue
       }
       const dir=c.h?PI/2:0,r=c.h?d:w,l=c.h?w:d;
       const at=(u,h,v)=>[x+(c.h?v:u),Y+h,z+(c.h?-u:v)];
       const panel=(u,h,v,a,b,d,t,mat=plain)=>m.panel(...at(u,h,v),a,b,d,t,mat,0,[0,dir,0]);
       for(const sign of sides){
          const wall=sign*(r-.59),aisle=r-c.depth-.895;
          if(c.stores.length){
            // Exterior back of the tenant row is a series of illuminated
            // window bays between alternating full-height reveals.
            panel(wall,3,0,.24,6,2*l-1.7,s.ink,brass);
            const count=ceil((2*l-2)/6.6),gap=(2*l-2)/count;
            for(let i=0;i<count;i++){
               const v=(i+.5-.5*count)*gap;
               const seq=o.town.index*31+o.index*7+i+31+17*sign;
               const loc=at(wall,0,v);
               const sq=f=>(f.x-o.x-loc[0])**2+(f.z-o.z-loc[2])**2;
               const shop=c.stores.reduce((a,b)=>sq(a)<sq(b)?a:b);
               showcase(m,s,at,wall,v,sign,gap,seq,shop.ctx.kind);
               panel(wall+sign*.398,3.05,v,.053,5.44,gap-.26,i%4===1?s.accent:s.glass,glass);
               panel(wall+sign*.241,2.98,v-gap*.5,.38,5.96,.27,s.metal,brass);
               panel(wall+sign*.439,2.82,v-gap*.5+.18,.052,5.4,.049,s.light,lit)
            }
            panel(sign*(r-c.depth*.5-.73),6.62,0,c.depth+.85,1.67,2*l-1.49,s.stone,stone);
            panel(sign*(aisle-.25),5.896,0,.11,.118,2*l-1.45,s.light,lit);
            panel(sign*(aisle-.169),6.25,0,.21,.539,2*l-1.43,s.ink,brass)
          }
          const v=sign*(l-.62);
          panel(0,6.71,v,2*r-.67,1.892,.66,s.ink,brass);
          panel(0,5.756,v+.36*sign,2*r-.58,.072,.293,s.light,lit);
          panel(0,7.591,v+.36*sign,2*r-.61,.106,.232,s.metal,brass);
          panel(0,5.533,v-.08*sign,min(15.4,r*1.3),.33,3.2,s.metal,brass);
          panel(0,5.351,v+sign*.94,min(14.8,r*1.22),.035,.11,s.light,lit);
          const entrance=c===o.town.mall.gate&&sign<0;
          if(!entrance){
             const words=letter(o.index)+' 馆　'+(c.address||(c.core?'观景电梯':'风物长街'));
             const signboard=plaque(g,o,...at(0,6.678,v+.38*sign),words,c.core?'LIFT   /   ESCALATOR':'STREET   GALLERY',9.75,dir+(sign>0?0:PI));
             signboard.scale.y=.64
          }
          for(const side of sides){
             const u=side*(r-1.08);
             panel(u,3.851,v,.91,7.69,.92,s.stone,stone);
             panel(u,.3,v,1.213,.6,1.212,s.ink,brass);
             panel(u,5.4,v,1.17,.21,1.12,s.metal,brass);
             panel(u,5.57,v,1.16,.048,1.16,s.light,lit)
          }
          for(const side of sides){
             const v=side*(l-1.78);
             panel(sign*min(r-2.46,8.85),.014,v,.061,.018,2.98,s.metal,brass)
          }
       }
       for(let j=0;j<=4;j++){
          const u=(j-2)*min(3.3,(r-2)*.32);
          // Start and end the cove at the escalator opening.
          const gap=c.core&&abs(u+(c.h?-3.05:3.05))<2.62?len*.5+.26:0;
          for(const side of sides){
             const v=side*(l+gap)*.5;
             panel(u,head-deck-.11,v,.313,.21,l-gap-.21,j%2?s.metal:s.ink,brass);
             panel(u,head-deck-.224,v,.183,.028,l-gap-.22,j%2?s.light:gold,lit)
          }
       }
    }
 }
 // The cap over a glazed mall bridge is also a real landing surface.
 // The main threshold occupies the address of the original two-storey
 // department store. A lit directory on the door jamb shows actual floors.
 // Entrance sections, from the doors to the outer drip line. Span, curve
 // and ribs respond to the roof seen from above. A jet and a pedestrian
 // encounter the very same surface, even when detail meshes are unloaded.
 const porticos={
   step:['river',12.4,5.61,3],bay:['arch',9.7,5.22,6],aero:['flight',13.9,5.62,2],
   work:['fold',11.3,4.79,4],river:['salon',10.1,5.48,6],east:['silk',12.8,5.37,5],
   south:['book',11.2,5.08,4],pier:['river',10.7,5.48,5],arts:['prism',12.5,5.49,6],
   reef:['shell',12.7,5.25,5],grove:['trellis',13.3,5.11,3],lake:['mirror',12.6,5.66,4],
   jade:['silk',11.6,5.42,3],head:['arch',8.7,5.26,5],north:['trellis',11.2,4.56,6],
   fruit:['orchid',11.8,5.45,5],woods:['arch',12.2,4.91,3],riverbend:['tile',12.4,5.18,3],
   falls:['stage',10.9,5.41,5],garden:['stage',12.8,5.24,3],resort:['orchid',12.6,5.48,3],
   sail:['flight',12.7,5.48,4],quiet:['tile',10.9,4.93,6],hearth:['salon',8.9,5.31,4],
   seaside:['fold',13.6,5.23,6],forest:['shell',12.1,5.34,3],red:['prism',12.9,4.78,4],
   lodge:['book',9.4,5.18,2]
 };
 function entranceRoof(o,g,m,skin=null){
    const s=o.style,c=o.town.mall.gate,[kind,span,depth,periods]=porticos[o.key];
    const r=min(span,c.rx-.674),tint=s.metal,edge=s.light;
    const X=c.x-o.x,Z=c.t-o.z,n=periods*8;
    const timber=['book','tile','trellis'].includes(kind)||o.key==='woods';
    const crystal=['mirror','flight','salon','silk','arch','prism'].includes(kind);
    const warm=timber?0x98684a:tint,silver=o.key==='aero'||o.key==='sail'?0xf3f0ea:warm;
    const range=kind==='fold'||kind==='prism'?4:kind==='trellis'?7:5;
    function roof(x,t){
       const a=x*PI,f=1-x*x,h=abs(x),pulse=(1+cos(periods*a))*.5;
       const arch=sqrt(max(0,f)),w=periods*.077;
       let rise=0,projection=1;
       switch(kind){
         case 'river':
          rise=.79+.711*sin(a+.412*t+w)+.211*pulse;projection=.844+.133*cos(a*1.78+.769);break;
         case 'arch':
          rise=1.72*sqrt(max(0,1-x*x))+.148*pulse-.082;projection=.829+.169*arch;break;
         case 'flight':
          rise=1.566*h**1.32+.334*pulse+.133;projection=.817+.159*h;break;
         case 'fold':
          rise=.083+1.066*abs(1-2*((x+1)*periods*.5%1))+.311*f;projection=.949+.041*pulse;break;
         case 'salon':
          rise=.332+1.278*arch;projection=.804+.196*arch;break;
         case 'silk':
          rise=.931+.654*sin(1.62*a+t*2.72)+.154*x;projection=.836+.153*cos(a+.96);break;
         case 'book':
          rise=.266+1.44*h-.491*x*x+.252*abs(sin(a*2));projection=.868+.112*h;break;
         case 'prism':
          rise=.117+1.23*abs(sin(1.571*(x+.58*t)))+.371*abs(sin(a*periods*.5));
          projection=.824+.151*abs(sin(a));break;
         case 'shell':
          rise=.18+1.36*arch+.297*pulse;projection=.838+.158*pulse;break;
         case 'trellis':
          rise=.349+.64*f+.294*sin(a+1.248*t);projection=.91+.086*sin(a+.38);break;
         case 'mirror':
          rise=1.433-.951*f+.247*cos(2*a);projection=.912+.078*cos(2*a);break;
         case 'orchid':
          rise=.586+.376*arch+.684*pulse;projection=.81+.18*pulse;break;
         case 'tile':
          rise=.043+1.284*h**4+.24*f;projection=.953-.147*h;break;
         case 'stage':
          rise=.223+.543*f+.118*pulse;projection=.909+.068*f;break
       }
       // The rear sill runs flush along the shop glass while the front
       // can open gently like a fan. No edge enters the carriageway.
       const width=kind==='shell'||kind==='flight'||kind==='orchid'?.832+.168*t:1;
       const y=kind==='tile'?5.19+(1-t)**1.64*1.087+t*rise:5.29+.262*(1-t)+t*rise;
       return [x*r*width,y,-.11-(depth-.11)*t*projection]
    }
    const points=Array.from({length:n+1},(_,i)=>Array.from({length:range+1},(_,j)=>roof(2*i/n-1,j/range)));
    if(skin){
       for(let i=0;i<n;i++)for(let j=0;j<range;j++)skin(points[i][j],points[i+1][j],points[i+1][j+1],points[i][j+1]);
       return
    }
    const at=([x,y,z],dy=0)=>[X+x,y-head+dy,Z+z];
    const beam=(a,b,dy,d,col,mat=brass)=>m.pole(at(a,dy),at(b,dy),d,col,mat,5);
    const panel=(a,b,h,d,col,mat=brass)=>m.face(at(a,h),at(b,h),at(b,d),at(a,d),col,mat);
    const fascia=kind==='stage'?.646:kind==='salon'?.353:kind==='tile'?.287:.189;
    for(let i=0;i<n;i++){
       const left=points[i],right=points[i+1],a=left[range],b=right[range],stripe=floor(i/4)%2;
       for(let j=0;j<range;j++){
          const A=left[j],B=right[j],C=right[j+1],D=left[j+1];
          const pane=crystal?(kind==='prism'?(i+j)%3>0:true):kind==='orchid'?stripe:kind==='trellis'||kind==='river'&&i%4!==0;
          const color=kind==='tile'?o.key==='riverbend'?0x303638:0x615a4c:
             kind==='stage'?s.ink:timber?stripe?0xb9865b:0x92613b:stripe?s.stone:s.accent;
          m.face(at(A),at(B),at(C),at(D),pane?s.glass:color,pane?smoke:timber?oak:brass);
          if(!i||i%2===0||kind==='flight'||kind==='fold'||kind==='trellis'){
             beam(A,D,-.08,kind==='flight'?.089:.048,silver,timber?oak:brass);
             if(i%4===0||kind==='flight')beam(A,D,-.152,.023,edge,lit)
          }
          if(kind==='prism'||kind==='mirror')beam((i+j)%2?A:B,(i+j)%2?C:D,-.069,.043,tint);
          if((kind==='arch'||kind==='salon')&&!(j%2)||kind==='trellis')beam(A,B,-.088,.048,warm,timber?oak:brass);
          if(kind==='stage')m.disc(...at(A,-.099),.091,.126,gold,lit,8)
       }
       panel(a,b,.042,-fascia,kind==='stage'?s.accent:kind==='tile'?0x70503a:silver,timber?oak:brass);
       panel(a,b,-fascia,-fascia-.058,edge,lit);
       if(kind==='stage'||kind==='salon'){
          panel(a,b,-fascia*.31,-fascia*.38,gold,lit);
          beam(a,b,.071,.069,s.metal)
       }
       if(kind==='trellis'&&abs(i/n-.5)>.222){
          const P=at(a,.078),Q=at(b,.078),S=at(left[range-1],.076);
          GalleriaGarden10.bed(g,P,Q,S,341+i,.963,i%3===2,true)
       }
    }
    for(const sign of sides){
       const base=[sign*6.456,3.823,-3.634],hub=[sign*6.456,5.062,-3.634];
       const spread=kind==='flight'||kind==='book'||kind==='trellis'?5:3;
       for(let k=-spread;k<=spread;k++){
          const i=round(n*(1+sign*(6.456/r+k*.347/spread))*.5);
          const target=points[clamp(i,0,n)][range-1];
          m.pole(at(base),at(target,-.042),k===0?.113:.045,k%3===0?edge:silver,k%3===0?lit:brass,6)
       }
       m.pole(at(hub),at(roof(sign*6.456/r,.81)),.128,tint,brass,7);
       if(kind==='salon'||kind==='arch'||kind==='orchid'||timber){
          for(const h of [.71,.773,3.72,4.04])
             m.disc(...at([base[0],h,base[2]]),h>3.9?.481:.392,.063,tint,brass,18)
       }
       if(kind==='tile'||kind==='stage'){
          for(let j=0;j<3;j++){
             const [x,y,z]=at(roof((5.08-1.106*j)*sign/r,.746));
             const h=y-.781-.19*(j%2);
             m.pole([x,y,z],[x,h,z],.012,tint,brass,6);
             m.disc(x,h,z,.244,.526,kind==='tile'?0xff924d:s.light,lit,16);
             for(const k of sides)m.disc(x,h+.267*k,z,.194,.04,tint,brass,12)
          }
       }
    }
 }
 function gate(o,g,m){
    const mall=o.town.mall,c=mall.gate;if(c.wing!==o)return;
    const s=o.style,x=c.x-o.x,z=c.t-o.z,y=-head;
    const put=(u,h,v,w,d,l,t,mat=plain)=>m.panel(x+u,y+h,z+v,w,d,l,t,mat);
    const ink=s.ink,rim=s.metal;
    entranceRoof(o,g,m);
    for(const i of sides){
       const wide=c.rx-7.321,u=i*(7.1+wide/2);
       put(u,2.759,.469,wide,5.516,.112,s.glass,smoke);
       put(u,.293,.426,wide,.586,.259,ink,brass);
       put(u,.642,.331,wide,.071,.117,s.light,lit);
       const n=ceil(wide/2.96);
       for(let j=0;j<=n;j++)put(i*(7.1+wide*j/n),2.743,.392,.139,5.49,.253,rim,brass);
       put(i*7.19,2.81,.065,.633,5.618,.981,rim,brass);
       put(i*7.19,2.668,-.442,.336,5.227,.024,s.light,lit);
       put(i*6.456,2.547,-3.634,.488,5.134,.513,ink,brass);
       put(i*6.456,2.382,-3.911,.177,4.37,.064,gold,lit);
       put(i*6.456,.282,-3.634,.847,.562,.917,rim,brass);
       const v=i*5.735;
       put(v,1.63,-.54,1.965,3.243,.251,ink,brass);
       put(v,3.258,-.54,2.093,.061,.329,gold,lit);
       welcome(g,o,x+v,y+1.727,z-.687,i);
    }
    GalleriaGarden10.plant(g);
    put(0,.015,.097,8.476,.023,3.426,ink,wool);
    put(0,.033,-1.43,8.423,.014,.071,rim,brass);
    put(0,4.675,.31,14.111,1.512,.273,s.ink,brass);
    put(0,5.356,.139,14.181,.061,.071,rim,brass);
    logotype(g,o,[x,y+4.641,z+.113],PI);
    put(0,3.954,.44,14.773,.199,.513,rim,brass)
 }
 // A bridge is recognisable from the air as well as from its interior.
 function bridgeCrown(b,m,far){
    const s=b.fromWing.style,w=b.w*.5,l=(b.end-b.p)*.5;
    const kind=(b.fromWing.town.index+b.fromWing.index)%5,n=far?4:12;
    const top=(i,z)=>{
       const a=2*i/n-1;
       return [a*w,5.02+[.54*(1-a*a),.76*(1-abs(a)),.133,.423*cos(a*PI*1.5)+.46,.93*sqrt(max(0,1-a*a))][kind],z]
    };
    for(let i=0;i<n;i++){
       const p=top(i,-l),q=top(i,l),a=top(i+1,-l),c=top(i+1,l);
       m.face(p,q,c,a,i===0||i===n-1?s.metal:far?s.glass:s.accent,brass);
       if(!far)m.pole(p,q,.05,i%4?s.metal:s.light,i%4?brass:lit,6)
    }
    for(const sign of sides){
       m.panel(sign*(w-.126),5.055,0,.274,.243,2*l,s.metal,brass);
       m.panel(sign*(w-.128),5.212,0,.159,.094,2*l,s.light,lit)
    }
    if(far)return;
    const panels=ceil(2*l/4.67);
    for(let j=0;j<=panels;j++){
       const z=2*l*j/panels-l;
       for(let i=0;i<n;i++){
          const p=top(i,z),q=top(i+1,z);
          m.face(p,q,[q[0],q[1]+.129,z],[p[0],p[1]+.129,z],s.stone,plain);
          m.face([p[0],p[1]+.13,z],[q[0],q[1]+.13,z],[q[0],q[1]+.13,z+.132],[p[0],p[1]+.13,z+.132],s.metal,brass)
       }
    }
 }
 function bridge(b,g,m,far){
    if(b.fromWing.leaf)return Qingchuan10.bridge(b,g,m,far);
    bridgeCrown(b,m,far);
    const s=b.fromWing.style,l=(b.end-b.p)/2,w=b.w/2;
    m.panel(0,-.275,0,b.w,.55,2*l,s.stone,far?plain:lobby);
    m.panel(0,4.855,0,b.w,.23,2*l,s.metal,brass);
    const n=ceil((2*l)/4.66),v=(2*l)/n;
    const arch=(b.fromWing.town.index+b.fromWing.index)%4;
    for(const sign of sides){
       const x=sign*(w-.14);
       m.panel(x,2.4,0,.114,4.66,2*l,s.glass,far?plain:smoke);
       m.panel(x,1.087,0,.219,.088,2*l,s.metal,brass);
       m.panel(x,.105,0,.31,.21,2*l,s.ink,brass);
       m.panel(x,4.656,0,.293,.088,2*l,s.light,lit);
       if(far)continue;
       m.panel(.58*x,4.724,0,.091,.023,2*l,gold,lit);
       m.panel(sign*(w-1.31),.015,0,.14,.018,2*l,s.accent,brass);
       for(let j=0;j<n;j++){
          const z=j*v-l;
          m.panel(x,2.345,z,.202,4.698,.153,s.metal,brass);
          if(arch!==2)for(const side of arch===1?sides:[j%2?1:-1]){
             const a=[x+.17*sign,side===1?.08:4.72,z],p=[a[0],side===1?4.72:.08,z+v];
             m.pole(a,p,arch===3?.125:.083,arch===3?s.stone:s.metal,brass,6)
          }else{
             for(let i=1;i<=4;i++){
               const dx=sin(PI*i/5)*.23;
               m.panel(x+sign*(dx+.08),2.384,z+i*v/5,.105,4.736,.106,s.metal,brass)
             }
          }
          m.panel(x,1.183,z+v*.5,.226,.036,v*.856,s.light,lit);
          m.panel(x*.5,4.618,z,w,.243,.188,s.ink,brass)
       }
    }
    if(far)return;
    for(const k of sides){
       const wing=k>0?b.toWing:b.fromWing;
       const target=letter(wing.index)+' 馆　'+wing.programme[2][2].split(' · ')[0];
       const sign=plaque(g,wing,0,3.84,k*(l-2.35),target,'GALLERY   '+letter(wing.index)+'   /   3F',min(w*1.45,6.66),k>0?PI:0);
       sign.scale.y=.74;
       m.panel(0,4.52,k*(l-2.35),.048,.55,.048,s.metal,brass)
    }
 }
 // A single transparent enamel sheet for both faces of every lift. Keep
 // it out of the directory texture pool, which also has to repaint signs
 // on fast camera turns. Direction is derived from the real shaft normal.
 let enamelNumbers;
 function directoryFaces(o,g){
    if(!enamelNumbers){
       const font=R8.canvasTexture(1600,1024,p=>{
          p.textAlign='center';p.textBaseline='middle';
          for(let j=0;j<5;j++)for(const s of sides){
             p.save();p.translate(j*320+160,s>0?768:256);
             p.fillStyle='#e7c489';p.strokeStyle='#e7c489';p.lineWidth=2;
             p.beginPath();p.arc(0,-85,122,PI*.74,PI*2.26);p.stroke();
             p.fillStyle='#ffefcc';p.font='500 118px Georgia,serif';p.fillText((j+1)+'F',0,-76);
             p.fillStyle='#ffe8b4';p.fillRect(-32,19,64,3);
             p.fillStyle='#fff8e5';p.font='600 36px "PingFang SC",sans-serif';
             p.fillText('观景电梯',0,77);p.font='500 19px Georgia,serif';p.fillText('L I F T S',0,125);
             p.scale(-s,1);p.lineWidth=6;p.lineJoin='round';p.strokeStyle='#ffdc94';
             p.beginPath();p.moveTo(-46,184);p.lineTo(46,184);p.moveTo(21,163);p.lineTo(46,184);p.lineTo(21,205);p.stroke();
             p.restore()
          }
       },'观景梯 · 楼显与转向');
       enamelNumbers=new T.MeshBasicMaterial({map:font,alphaTest:.286,side:T.DoubleSide});
       enamelNumbers.name='观景电梯 · 侧面楼层';enamelNumbers.userData.islandLight=true
    }
    const xyz=[],uv=[],ids=[];
    for(const c of o.cores)for(const [k,y] of o.ys.entries())for(const s of sides){
       const p=c.shaft,n=xyz.length/3;
       const base=k?2.842:3.484;
       for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const u=p.at(s*2.414,0,-s*i*1.122);
          xyz.push(u.x-o.x,y-o.ys[1]+base+1.804*j,u.z-o.z);
          uv.push((k+.5+.497*i)/5,(s>0?.25:.75)+.249*j)
       }
       ids.push(n,n+1,n+2,n,n+2,n+3)
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids);geo.computeBoundingSphere();
    R8.draw(g,geo,enamelNumbers,'楼层与电梯方向',false)
 }
 function lift(o,c,k,g,m){
    const {shaft:p}=c,y=o.ys[k]-o.ys[1],s=o.style,h=(k?pitch:head)-deck;
    const x=p.x-o.x,z=p.z-o.z,a=p.angle;
    const at=(u,H,v)=>[x+p.c*u+p.s*v,y+H,z-p.s*u+p.c*v];
    const panel=(u,H,v,l,w,d,c,t=plain)=>m.panel(...at(u,H,v),l,w,d,c,t,0,[0,a,0]);
    panel(0,h/2,0,4.654,h,3.96,s.ink,brass);
    // A bridge may arrive behind the shaft. Give that direction its own
    // floor number and a wrap-around route, without a false second lift door.
    if(k>0||o.suites1042.some(t=>!t.k)){
       const places=o.suites1042.filter(t=>t.k===k);
       const axis=-2.009;
       panel(0,h*.492,axis,4.096,h-.954,.052,s.accent,stone);
       for(const sign of sides){
          panel(sign*2.093,h*.491,axis-.021,.061,h-1.012,.057,s.metal,brass);
          panel(sign*1.951,h*.491,axis-.035,.032,h-1.104,.047,gold,lit)
       }
       panel(0,2.594,axis-.042,3.77,1.954,.047,s.ink,brass);
       for(const v of [1.58,3.61])panel(0,v,axis-.064,3.816,.027,.041,s.metal,brass);
       for(let i=-8;i<9;i++){
          const t=i*.217,crest=.554+.304*(1+cos(t*3.32+o.index+k));
          panel(t,.594+crest*.375,axis-.039,.108,crest*.75,.037,i%3?s.metal:s.ink,brass)
       }
       const label=letter(o.index)+' 馆　'+(k+1)+'F';
       plaque(g,o,...at(0,2.983,axis-.091),label+'　绕至正面乘梯','LIFT   /   AROUND THE CORNER',3.294,a+PI);
       const services=[...new Set(places.map(t=>t.type))];
       if(services.length)plaque(g,o,...at(0,2.146,axis-.091),services.slice(0,2).join(' · '),'ON THIS FLOOR',3.041,a+PI);
       else for(const sign of sides){
          const tip=at(sign*1.45,2.084,axis-.083);
          m.pole(at(0,2.084,axis-.083),tip,.031,s.light,lit,6);
          for(const v of [-.192,.192])m.pole(at(sign*1.142,2.084+v,axis-.083),tip,.035,s.light,lit,6)
       }
    }
    for(const sign of sides){
       panel(sign*.651,1.405,2.012,1.282,2.808,.079,s.metal,brass);
       panel(sign*.689,1.614,2.066,.876,1.756,.028,s.glass,smoke);
       panel(sign*.073,1.4,2.069,.046,2.8,.038,gold,lit);
       panel(sign*1.416,1.513,2.042,.183,3.023,.22,s.stone,stone);
       panel(sign*1.565,1.534,2.018,.034,3.12,.09,s.light,lit);
       panel(sign*2.331,h/2,0,.083,h,3.659,s.accent,brass);
       panel(sign*2.38,h*.5,0,.032,h-.847,2.271,s.ink,brass);
       for(const edge of sides){
          for(let j=0;j<5;j++){
             const z=edge*(1.237+j*.133);
             panel(sign*2.393,h/2,z,.054,h-.642,.067,j===0?s.light:s.metal,j===0?lit:brass)
          }
          panel(sign*2.412,edge>0?h-.441:.386,0,.037,.05,3.59,s.metal,brass);
          panel(sign*2.391,h*.5,edge*1.86,.081,h,.072,gold,lit)
       }
    }
    panel(0,3.025,2.048,3.39,.412,.259,s.metal,brass);
    panel(0,h-.16,0,4.83,.32,4.11,s.metal,brass);
    panel(0,h-.37,0,4.78,.061,4.02,s.light,lit);
    panel(1.947,1.35,2.045,.356,.736,.113,s.metal,brass);
    panel(1.947,1.35,2.108,.318,.704,.024,graphite,brass);
    for(const sign of sides)m.pole(at(1.947,1.36+sign*.14,2.129),at(1.947,1.36+sign*.14,2.158),.078,sign>0?gold:opal,lit,12);
    plaque(g,o,...at(0,3.72,2.039),(k+1)+' F　观景梯',letter(o.index)+'　/　LIFT  0'+c.num,2.96,a);
    if(c.tunnel){
       const dest=c.tunnel.access104[c.tunnel.ends.indexOf(c)];
       plaque(g,o,...at(0,4.797,2.039),'B1 过街 · '+c.tunnel.name,dest.detail,3.328,a)
    }
    panel(0,.012,2.768,3.227,.012,1.31,s.metal,brass);
    for(let j=0;j<5;j++)panel(0,.026,2.19+.113*j,2.831,.011,.032,s.ink,brass)
 }
 function stairs(o,e,g,m){
    const x=e.x-o.x,z=e.z-o.z,h=e.y-o.ys[1],r=e.rise,l=len/2,s=o.style;
    const at=(u,y,v)=>[x+u*e.c+v*e.s,h+y,z-u*e.s+v*e.c];
    const beam=(u,a,b,off,width,colour,mat)=>{
       const run=hypot(b-a,r*(b-a)/len);
       m.panel(...at(u,r*((a+b)/len*.5+.5)+off,(a+b)/2),width,width,run,colour,mat,0,[-Math.atan2(r,len),e.angle,0])
    };
    m.panel(...at(0,r/2-.171,0),4.729,.333,hypot(len,r),graphite,brass,0,[-Math.atan2(r,len),e.angle,0]);
    if(e.lobbyRail){
       // Clear glass above the top of each floor slot. The open ends
       // are reserved for the actual boarding and landing directions.
       const edge=(a,b,c,d)=>{
          const from=y=>at(a,r+y,b),to=y=>at(c,r+y,d);
          m.face(from(.09),to(.09),to(1.11),from(1.11),s.glass,smoke);
          for(const [lo,hi,col,t] of [[-.089,.078,s.metal,brass],[.078,.129,s.light,lit],[1.087,1.159,s.metal,brass]])
             m.face(from(lo),to(lo),to(hi),from(hi),col,t);
          m.pole(from(1.144),to(1.144),.053,s.metal,brass,6);
          const n=ceil(hypot(a-c,b-d)/2.32);
          for(let i=0;i<=n;i++){
             const u=a+(c-a)*i/n,v=b+(d-b)*i/n;
             m.panel(...at(u,r+.566,v),.068,1.142,.068,s.metal,brass)
          }
       };
       for(const side of sides)edge(side*2.35,-l,side*2.35,l);
       if(e.last)edge(-2.35,-l,2.35,-l)
    }
    // Folded-metal cheeks and recessed nosing lights, visible from the court below.
    for(const u of [-2.28,0,2.28]){
       beam(u,-l,l,-.257,.177,s.metal,brass);
       beam(u*.891,-l,l,-.348,.066,s.light,lit);
       beam(u*.799,-l,l,-.347,.086,s.metal,brass);
       m.face(at(u,-.09,-l),at(u,r-.09,l),at(u,r+1.058,l),at(u,1.058,-l),s.glass,smoke);
       beam(u,-l,l,1.087,.116,graphite,brass);beam(u,-l,l,.161,.055,gold,lit);
       beam(u,-l,l,-.04,.153,s.metal,brass);
       for(const v of [-1,1]){
         const H=v<0?0:r;
         m.panel(...at(u,H+.523,v*l),.133,1.069,.173,s.metal,brass,0,[0,e.angle,0]);
         m.panel(...at(u,H+1.068,v*(l+.23)),.12,.127,.526,graphite,brass,0,[0,e.angle,0])
       }
    }
    for(let j=1;j<22;j++){
       const v=j*len/22-l;
       m.panel(...at(0,r*j/22-.356,v),4.527,.053,.146,j%5?s.metal:s.light,j%5?brass:lit,0,[-Math.atan2(r,len),e.angle,0])
    }
    for(const v of sides){
       const y=v>0?r:0;
       m.panel(...at(0,y+.009,v*(l+.64)),4.537,.017,1.24,0xb2aa98,brass,0,[0,e.angle,0]);
       for(const u of sides){
         const x=u*1.14;
         for(const d of sides){
           const t=v*u===1?0x75ffe0:0xff886c;
           m.pole(at(x,y+.038,v*(l+.8)-u*.246),at(x+d*.316,y+.038,v*(l+.8)+u*.164),.051,t,lit,6)
         }
       }
    }
 }
 // The two adjacent flights travel in opposite directions. Their step
 // matrices and player motion use the same time base and horizontal speed.
 const stepG=new T.BoxGeometry(2.094,.274,len/42+.007);
 const stepM=R8.phong('扶梯 · 踏板',0x4d565d,57,0x515251);
 stepM.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 tread;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tread=position;');
    sh.fragmentShader='varying vec3 tread;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float line=smoothstep(.134,.144,tread.y+abs(tread.z)*.064)*smoothstep(.136,.152,abs(tread.z));
      diffuseColor.rgb*=.789+.212*sin(tread.x*170.);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.6,.12),max(line,smoothstep(.979,.99,abs(tread.x))));
    `)
 };
 const mat=new T.Matrix4();
 const steps=new T.InstancedMesh(stepG,stepM,84*48);
 steps.frustumCulled=false;steps.count=0;steps.name='购物中心 · 上行与下行扶梯';scene.add(steps);
 function animate(belts){
    let n=0;
    for(const e of belts)for(const side of sides){
       if(n+42>steps.instanceMatrix.count)break;
       const delta=state.time*1.32*42/len*(-side),phase=delta-floor(delta);
       mat.makeRotationY(e.angle);
       for(let j=0;j<42;j++){
          const f=(j+phase)/42,u=1.14*side,v=len*(f-.5);
          mat.setPosition(e.x+e.c*u+e.s*v,e.y+f*e.rise-.119,e.z+e.c*v-e.s*u);
          steps.setMatrixAt(n++,mat)
       }
    }
    if(n)steps.instanceMatrix.needsUpdate=true;
    steps.count=n;steps.visible=n>0
 }
 function detail(o,g,m){
    const {metal,light,accent,ink}=o.style;
    directoryFaces(o,g);
    for(const c of o.cores){
       for(let k=0;k<o.ys.length;k++)lift(o,c,k,g,m);
       for(const e of c.belts)stairs(o,e,g,m)
    }
    if(o.flight){
       const {base:b,angle,edges,sides:flanks}=o.flight;
       const x=b.x-o.x,z=b.z-o.z,dx=sin(angle),dz=cos(angle);
       const corner=(u,v,h)=>[x+dz*u+dx*v,h,z-dx*u+dz*v];
       for(const e of o.flight.belts)stairs(o,e,g,m);
       for(let j=2;j<o.ys.length;j++){
          const y=(j-1)*pitch;
          for(const [p,q] of edges){
             const foot=t=>corner((t[0]-x)*dz-(t[1]-z)*dx,Math.sign((t[0]-x)*dx+(t[1]-z)*dz)*len/2,y-.01);
             m.face([p[0],y-.01,p[1]],[q[0],y-.01,q[1]],foot(q),foot(p),o.style.stone,lobby);
             const lo=v=>[v[0],y-.361,v[2]];
             m.face(lo(foot(p)),lo(foot(q)),lo([q[0],y,q[1]]),lo([p[0],y,p[1]]),ink,brass)
          }
          const rail=(u,v,a,b)=>{
            m.face(corner(u,v,y-.03),corner(a,b,y-.03),corner(a,b,y+1.127),corner(u,v,y+1.127),o.style.glass,smoke);
            for(const [h,t,c,mat] of [[-.21,.124,metal,brass],[.138,.037,gold,lit],[1.102,.066,metal,brass]])
               m.pole(corner(u,v,y+h),corner(a,b,y+h),t,c,mat,8)
          };
          for(const {s,stop} of flanks)for(const d of sides){
             rail(s*2.306,d*len/2,s*2.306,d*stop);
             m.pole(corner(s*2.306,d*stop,y-.15),corner(s*2.306,d*stop,y+1.158),.058,metal,brass,8)
          }
          if(j===o.levels)rail(-2.36,-len/2,2.36,-len/2)
       }
    }
    for(let k=0;k<o.levels;k++){
       const y=k*pitch;
       const cuts=o.plates[k+1].cuts;
       for(let i=0;i<2;i++){
          // Fins and strips end at the open light wells, even over the
          // highest gallery. Never put a ceiling back into the atrium.
          const half=i?o.rz:o.rx,r=i?o.rx:o.rz,n=ceil(2*r/(i?11.8:6.7));
          for(let j=0;j<n;j++){
             const v=(2*(j+.5)/n-1)*r;
             const gaps=[];
             if(o.leaf){
                const a=o.frames[k+1];
                if(!i){
                   if(abs(v)>a.h-1)continue;
                   const [l,u]=a.span(v);
                   gaps.push([-half,l+.4],[u-.4,half])
                }else continue
             }else{
                for(const d of sides){
                   const X=i?v:half*d,Z=i?half*d:v;
                   const a=o.cornerR[Z<0?X<0?0:1:X<0?3:2],u=abs(v)-r+a;
                   if(u<=0)continue;
                   const inset=a-sqrt(max(0,a*a-u*u))+.29;
                   gaps.push(d<0?[-half,-half+inset]:[half-inset,half])
                }
             }
             for(const h of cuts){
                const dx=i?h.z:h.x,dz=i?h.x:h.z,w=i?h.rz:h.rx,d=i?h.rx:h.rz;
                if(abs(v-dz)<d+.32)gaps.push([dx-w-.34,dx+w+.34])
             }
             const strip=(a,b)=>{
                if(b-a<1.32)return;
                const x=i?v:(a+b)/2,z=i?(a+b)/2:v,len=b-a;
                const height=y+pitch-deck;
                m.panel(x,height-(i?.059:.127),z,i?.18:len,i?.104:.211,i?len:.216,i?metal:ink,brass);
                m.panel(x,height-(i?.125:.246),z,i?.07:len-.15,.026,i?len-.15:.087,j%4?gold:light,lit)
             };
             let p=-half+.16;
             for(const [l,r] of gaps.sort((a,b)=>a[0]-b[0])){strip(p,l);p=max(p,r)}
             strip(p,half-.16)
          }
       }
       for(const a of o.holes){
          for(const [p,q] of a.rails){
             const n=ceil(hypot(q[0]-p[0],q[1]-p[1])/2.23);
             if(k>0)for(let j=0;j<n;j++){
               const r=j/n,x=p[0]*(1-r)+q[0]*r,z=p[1]*(1-r)+q[1]*r;
               m.panel(x,y+.621,z,.069,1.208,.069,metal,brass);
               if(!j)m.panel(x,y+.18,z,.114,.31,.114,metal,brass)
             }
          }
          if(!k)garden(o,a,m);else GalleriaGarden10.cornice(o,a,k,m)
       }
    }
    for(const p of o.columns){
       const h=o.H-deck;
       m.disc(p.x,h/2,p.z,.343,h,o.style.stone,stone,10);
       for(let k=0;k<o.levels;k++){
          const y=k*pitch;
          for(const [i,t,r,c,mat] of [[.15,.29,.463,ink,brass],[.336,.048,.465,gold,lit],[5.789,.28,.612,metal,brass],[5.607,.069,.572,light,lit]])
            m.disc(p.x,i+y,p.z,r,t,c,mat,10);
          for(let j=0;j<4;j++){
             const a=j*PI/2;
             m.panel(p.x+.337*sin(a),y+3,p.z+.337*cos(a),.062,5.411,.061,metal,brass)
          }
       }
    }
    for(const d of o.doors){
       const h=d.side==='N'||d.side==='S',s=d.side==='N'||d.side==='W'?-1:1;
       // The curving building line can sit up to 27 m behind the lot
       // boundary. Keep the sign within the gallery, clear of the bridge.
       const edge=o.leaf?o.frames[d.floor].span(d.offset)[s<0?0:1]:s*o.rx;
       const x=h?d.offset:edge-s*2.4,z=h?s*(o.rz-2.4):d.offset;
       const yaw=h?s>0?PI:0:s>0?-PI/2:PI/2;
       const text='↑　'+letter(d.to)+' 馆　空中连廊';
       m.panel(x,10.702,z,6.79,1.32,.234,ink,brass,0,[0,yaw,0]);
       const sign=plaque(g,o,x+(h?0:-s*.127),10.712,z+(h?-s*.127:0),text,'SKY WALK  /  3F',6.69,yaw);
       sign.scale.y=.721;
       const back=plaque(g,o,x+(h?0:s*.127),10.712,z+(h?s*.127:0),
          letter(o.index)+' 馆　'+o.programme[2][2].split(' · ')[0],o.style.en+'   /   3F',6.69,yaw+PI);
       back.scale.y=.721;
       for(const i of sides)m.panel(x+(h?2.68*i:0),11.78,z+(h?0:2.68*i),.048,1.262,.048,metal,brass)
    }
 }
 // The circle under a chandelier is also a landmark at eye height.
 // An island of planting, a water mirror or a low exhibition stage leaves
 // the complete ring between the display and the shop windows walkable.
 function garden(o,h,m){
   const {x,z}=h,r=h.radius,s=o.style,n=h.theme;
   const pond=n===0||n===3,green=n===1||n===4;
   m.disc(x,.144,z,r,.28,s.metal,brass,32);
   m.disc(x,.298,z,r+.02,.033,s.light,lit,32);
   m.disc(x,.346,z,r-.055,.062,pond?0x317987:green?0x4d6440:s.stone,pond?brass:stone,32);
   if(GalleriaArcade104.centre(o,h,m))return;
   const a=hash(o.town.index,h.path.length)*tau;
   if(pond){
      for(let j=1;j<=3;j++)m.hoop(x,.409,z,r*(.192+.191*j),.039,j%2?s.light:s.metal,j%2?lit:brass,'y',28);
      for(let j=0;j<12;j++){
         const t=a+tau*j/12,dx=sin(t)*r*.578,dz=cos(t)*r*.578;
         const p=u=>[x+dx*(1-u*.62),.39+sin(PI*u)*(j%2?.68:1.23),z+dz*(1-u*.62)];
         for(let k=0;k<6;k++)m.pole(p(k/6),p((k+1)/6),.038,0xb3f8ff,glass,5);
         m.disc(x+dx,.431,z+dz,.086,.028,opal,lit,8)
      }
   }else if(green){
      for(let j=0;j<32;j++){
        const t=a+tau*j*.38197,d=r*(.15+.72*sqrt((j+.6)/33));
        const u=x+cos(t)*d,v=z+sin(t)*d,b=.64+(1-d/r)*1.43;
        const p=[u,.367,v],end=[u+cos(t)*.14,b,v+sin(t)*.14];
        m.pole(p,end,.036,0x606536,oak,5);
        for(let k=0;k<4;k++){
          const h=t+k*2.398,r=.32+.37*hash(j+1,k),l=b-.31*k;
          const a=[u,l,v],B=[u+sin(h)*r,l+.318,v+cos(h)*r],C=[u+sin(h)*r*1.35,l+.205,v+cos(h)*r*1.35];
          for(let s of sides)m.face(a,[B[0]+s*.194*cos(h),B[1]-.094,B[2]-s*.194*sin(h)],C,B,
             j%8===0&&!k?0xf3d8b3:[0x689456,0x3d815a,0x42693e,0x79a366][k],plain)
        }
      }
   }else{
      for(let j=0;j<8;j++){
        const t=a+j*PI/4,b=.58+1.13*(1+cos(t))*.5;
        const x1=x+.55*r*cos(t),z1=z+.55*r*sin(t);
        m.panel(x1,.39+b*.5,z1,.379,b,.471,j%2?s.accent:s.metal,brass,0,[.131,t,.238]);
        m.panel(x1,b+.412,z1,.38,.041,.48,j%2?gold:opal,lit,0,[0,t,.238])
      }
   }
 }
 function install(o){
    const m=o.town.mall,s=o.style;
    const blockers=[...o.cores,...o.holes];
    for(const h of o.holes){
       h.theme=([0,3,2,5,2,0,4,3,5,1,1,3,4,2,1,4,1,3,5,2,4,0,1,5,2,4,5,1][o.town.index]+o.index+o.holes.indexOf(h))%6;
       h.radius=clamp(min(h.rx,h.rz)*.29,1.47,4.815);
       const n=12,r=h.radius;
       for(let j=0;j<6;j++){
         const z=r*(2*(j+.5)/6-1),w=sqrt(max(.01,r*r-z*z))*2;
         block(o.x+h.x,o.z+h.z+z,w,2*r/6+.01,0,o.ys[1],o.ys[1]+(h.theme%3===0?.44:1.74),'exhibit')
       }
    }
    o.columns=[];
    const nx=max(1,round(o.W/18)),nz=max(1,round(o.D/18));
    for(let i=1;i<nx;i++)for(let j=1;j<nz;j++){
       const p={x:(i/nx-.5)*o.W,z:(j/nz-.5)*o.D,rx:.49,rz:.49};
       if(o.leaf?!o.frames.at(-1).has(p.x,p.z,-5):!o.inside(p.x,p.z,-1))continue;
       if(blockers.some(b=>GalleriaDesign10.clipped(b,p,2.57)))continue;
       if(o.shops.some(b=>b.k&&abs(o.x+p.x-b.x)<b.rx+3.4&&abs(o.z+p.z-b.z)<b.rz+3.4))continue;
       if(o.doors.some(d=>abs(d.offset-(d.side==='N'||d.side==='S'?p.x:p.z))<d.width/2+1.1))continue;
       o.columns.push(p);
       block(o.x+p.x,o.z+p.z,.808,.808,0,o.ys[1],o.ys[1]+o.H,'post')
    }
    for(const c of o.units){
       if(c.garden){
          const a=c.pavilion;
          c.support=o.frames[0].has(a.x-o.x,a.z-o.z,-5.84)&&Math.abs(a.z-o.z)<o.rz-7;
          if(c.support)block(a.x,a.z,.89,.89,0,o.G,o.ys[1],'post');
          continue
       }
       for(const i of sides)for(const j of sides){
          block(c.x+i*(c.rx-(c.h?.62:1.08)),c.z+j*(c.rz-(c.h?1.08:.62)),.996,.996,0,o.G,o.ys[1],'post')
       }
       if(!c.stores.length)continue;
       for(const i of sides){
          const w=c.h?2*c.rx-1.7:.363,d=c.h?.363:2*c.rz-1.7;
          block(c.x+(c.h?0:i*(c.rx-.59)),c.z+(c.h?i*(c.rz-.59):0),w,d,0,o.G,o.ys[1],'wall')
       }
    }
    const entry=o.town.mall.gate;
    if(o===entry.wing){
       entranceRoof(o,null,null,Skins10.create(entry.x,o.G,entry.t,.171));
       for(const i of sides){
          const w=entry.rx-7.1;
          block(entry.x+i*(7.1+w*.5),entry.t+.47,w,.198,0,o.G,o.G+5.6,'glass');
          block(entry.x+i*6.456,entry.t-3.634,.55,.55,0,o.G-.02,o.G+5.144,'post');
          block(entry.x+i*5.735,entry.t-.54,1.97,.28,0,o.G,o.G+3.28,'sign')
       }
       block(entry.x,entry.t+.4,14.2,.333,0,o.G+3.89,o.G+5.47,'glass')
    }
    const sheets=new Map();
    o.roof=(a,b,c,d,t=.2)=>{
       if(!sheets.has(t))sheets.set(t,Skins10.create(o.x,o.ys[1],o.z,t));
       sheets.get(t)(a,b,c,d)
    };
    const g=o.far=R8.group(letter(o.index)+'馆 · 天际线',m.root,o.x,o.ys[1],o.z);
    const r=R8.model(g,false);
    shell(o,g,r,0);
    delete o.roof;
    for(const k of [0,o.levels]){
       const {y,points,tris}=o.plates[k];
       for(const [i,j,l] of tris){
          const p=id=>[points[id][0],y,points[id][1]];
          r.face(p(i),p(j),p(l),p(i),k&&o.leaf?0x62844a:s.stone)
       }
    }
    portal(o,g,r,true);r.end()
 }
 function shell(o,g,m,lod){
    if(o.leaf)Qingchuan10.shell(o,g,m,lod);
    else GalleriaArt10.draw(o,g,m,lod)
 }
 function render(o,g,mode){
   if(mode==='suite1042'){
      GalleriaRooms1042.draw(o,g)
   }else if(mode==='room'){
      const m=R8.model(g,false);GalleriaLife10.modelRoom(o,g,m);m.end()
   }else if(mode==='shop'||mode==='display'){
      const m=R8.model(g,false);
      GalleriaShops10.draw(o.ctx,o.shop,g,m,mode==='display');
      m.end();GalleriaShops10.seal?.(o.ctx,o.shop,g)
   }else if(mode==='link'){
      const m=R8.model(g,false);bridge(o,g,m,false);m.end();GalleriaGarden10.plant(g);
      if(g.userData.grove){GalleriaGarden10.forest(g,g.userData.grove);delete g.userData.grove}
   }else{
      const far=mode==='body';
      const a=R8.model(g,far);
      shell(o,g,a,far?1:2);a.end();GalleriaGarden10.plant(g);
      const interior=R8.group('馆内',g),b=R8.model(interior,false);
      if(far){floorplates(o,interior,b);portal(o,interior,b,false);gate(o,interior,b)}
      else detail(o,interior,b);
      b.end();GalleriaGarden10.plant(interior);
      if(far)GalleriaRooms1042.far(o,interior);
      if(o.leaf&&g.userData.grove){GalleriaGarden10.forest(g,g.userData.grove);delete g.userData.grove}
   }
   illuminate(g)
 }
 // Cache entries are keyed by site and detail level, not by screen frame.
 // Shared materials and sign textures outlive the generated vertex buffers.
 const live=new Set(),frustum=new T.Frustum(),pv=new T.Matrix4(),ball=new T.Sphere();
 function visible(x,y,z,r){
    ball.center.set(x,y,z);ball.radius=r;return frustum.intersectsSphere(ball)
 }
 let frameID=0,viewQuality=2;
 const eyeWorld=new V();
 function use(o,mode,parent,x,y,z,angle=0){
   let item=o['_'+mode];
   if(!item){
     const g=R8.group(mode,parent,x,y,z,angle);
     render(o,g,mode);
     item=o['_'+mode]={o,mode,g,last:0};live.add(item)
   }
   const plants=item.g.userData.plantsAt;
   if(plants){
      const dx=eyeWorld.x-x,dz=eyeWorld.z-z;
      plants(cos(angle)*dx-sin(angle)*dz,eyeWorld.y-y,sin(angle)*dx+cos(angle)*dz,viewQuality)
   }
   item.g.visible=true;item.last=frameID
 }
 function retire(item){
    const {g,o,mode}=item;
    g.userData.release?.();
    g.traverse(a=>{
       if(a.isInstancedMesh)a.dispose();
       if(a.geometry)a.geometry.dispose();
       if(a.userData.signRange10&&!a.material?.userData?.hasShopFill)a.material.dispose()
    });
    g.removeFromParent();o['_'+mode]=null;live.delete(item)
 }
 function init(m){
   m.root=R8.group(m.name,scene);
   for(const o of m.wings){install(o);GalleriaLife10.design(o)}
   GalleriaArcade104.plan(m);
   GalleriaRooms1042.plan(m);
   for(const b of m.links){
      const g=b.far=R8.group('过街天桥',m.root,b.x,b.y,b.z,b.h?PI/2:0);
      const r=R8.model(g,false);
      bridge(b,g,r,true);r.end()
   }
 }
 const distance=(x,z,o)=>hypot(max(0,abs(x-o.x)-o.rx),max(0,abs(z-o.z)-o.rz));
 function update(malls,cam,q){
   const {x,y,z}=cam.position,belts=[];
   frameID++;eyeWorld.copy(cam.position);viewQuality=q;
   // Never keep the previous shopping floor live after a map jump. Keep
   // a generous margin in front of both the camera and the reflected eye.
   for(const entry of live)if(entry.g.position.distanceToSquared(cam.position)>940**2)retire(entry);
   frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const m of malls){
      const tor=m.q,dist=hypot(max(0,abs(x-tor.x)-tor.w),max(0,abs(z-tor.z)-tor.d));
      m.root.visible=dist<2740;
      if(!m.root.visible)continue;
      for(const b of m.links){
         const d=hypot(distance(x,z,b),y-b.y);
         b.far.visible=d>221;
         if(!b.far.visible)use(b,'link',m.root,b.x,b.y,b.z,b.h?PI/2:0)
      }
      for(const o of m.wings){
         const r=distance(x,z,o),d=hypot(r,max(0,y-o.ys[1]-o.H));
         o.far.visible=d>(q?512:384);
         if(o.far.visible)continue;
         use(o,'body',m.root,o.x,o.ys[1],o.z);
         if(d>(q?118:82))continue;
         use(o,'inside',m.root,o.x,o.ys[1],o.z);
         if(y>o.ys[1]+o.H+16||r>84)continue;
         for(const c of o.cores)for(const e of c.belts)
            if(hypot(e.x-x,e.z-z,y-e.y)<78)belts.push(e);
         if(o.flight)for(const e of o.flight.belts)if(hypot(e.x-x,e.z-z,y-e.y)<86)belts.push(e);
         for(const t of o.suites1042){
            const p=t.p,reach=t.W+t.D;
            if(abs(y-p.y-2.2)<(q?10.4:7.8)&&hypot(p.x-x,p.z-z)<(q?72:51)+reach&&visible(p.x,p.y+2.5,p.z,reach))
               use(t,'suite1042',m.root,p.x,p.y,p.z,p.angle)
         }
         for(const room of o.rooms){
            const p=room.p;
            if(hypot(p.x-x,p.z-z,y-p.y)<(q?73:44)&&abs(y-p.y)<22&&visible(p.x,p.y+1.7,p.z,14))use(room,'room',m.root,p.x,p.y,p.z,p.angle)
         }
         for(const f of o.shops){
            const t=f.ctx,H=max(0,y-t.y-5.6,t.y-y),range=distance(x,z,f);
            if(range>(q?95:68)||H>20||!f.k&&H>5||!visible(f.x,t.y+2.8,f.z,23))continue;
            use(f,'shop',m.root,t.x,t.y,t.z,t.angle);
            if(range<(t.inner104?.prime?(q?71:57):t.inner104?(q?41:27):(q?31:23))&&H<4.3)use(f,'display',m.root,t.x,t.y,t.z,t.angle)
         }
      }
   }
   for(const item of live)if(item.last!==frameID){
      item.g.visible=false;
      if(frameID-item.last>72||live.size>320)retire(item)
   }
   GalleriaRooms1042.refresh(malls);
   GalleriaArcade104.goods(malls,cam,q);
   animate(belts)
 }
 return {init,update,live,shell,steps,illuminate,entranceRoof}
})();
