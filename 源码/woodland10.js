
// The near branches, the middle silhouette and the distant crown all grow
// from the same forked skeleton. A unit tree includes its buried root collar.
// Only the renderer uses distance. The planted sites and navigation do not.
const Canopy10=(()=>{
 const {hash,smooth:S,lerp:L,phong}=R8;
 function stream(initial){
   let seed=initial>>>0;
   return (a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 }
 const unit=(a,y=0)=>new V(cos(a),y,sin(a));
 const translate=(p,a,r,h)=>new V(p.x+r*cos(a),p.y+h,p.z+r*sin(a));
 const project=(v,s)=>v.clone().multiplyScalar(s);
 const blend=(a,b,s)=>a.clone().lerp(b,s);
 function buffers(){
   const p=[],col=[],uv=[],n=[],ix=[];
   const vertex=(v,m,c,s,t)=>{
      let a=p.length/3;
      p.push(v.x,v.y,v.z);n.push(m.x,m.y,m.z);col.push(c.r,c.g,c.b);uv.push(s,t);return a
   };
   function finish(name){
      let g=new T.BufferGeometry();g.name=name;
      for(const [k,w,b] of [['position',3,p],['normal',3,n],['color',3,col],['uv',2,uv]])g.setAttribute(k,new T.Float32BufferAttribute(b,w));
      g.setIndex(ix);g.computeBoundingSphere();partial9.compress?.(g);return g
   }
   return {p,ix,n,uv,col,vertex,finish}
 }
 // One small atlas contains leafing stems in four stages of growth. A
 // sprig has a petiole, vein, directional taper and a slightly turned edge.
 const sprays=R8.canvasTexture(1024,1024,(g,w,h)=>{
   const r=stream(113289);
   function blade(x,y,a,len,width,t,c){
      g.save();g.translate(x,y);g.rotate(a);
      let bend=width*r(-.393,.44),shade=r(.773,1.089)*t,b=Math.floor(r(-8,7));
      function rgb(f,sat=1){
        const m=shade*f;
        return 'rgb('+[c[0]*m*sat+b,c[1]*m+b,c[2]*m*sat+b].map(q=>clamp(q|0,0,255)).join(',')+')'
      }
      for(let side of [-1,1]){
        const j=side===1?1:.838,gx=g.createLinearGradient(0,0,len,0);
        gx.addColorStop(0,rgb(.763*j));gx.addColorStop(.67,rgb(.991*j));
        gx.addColorStop(1,rgb(1.239*j,.919));
        g.beginPath();g.moveTo(0,0);
        g.bezierCurveTo(len*.13,width*.696*side,len*.37,width*side+.63*bend,len*.689,.536*width*side+bend);
        g.quadraticCurveTo(len*.921,.162*width*side+.793*bend,len,bend);
        g.quadraticCurveTo(.63*len,.62*bend,0,0);
        g.fillStyle=gx;g.fill();
        for(let j=1;j<6;j++){
          const f=j/8,d=width*.53*side*sin(PI*f);
          g.beginPath();g.moveTo(f*len,f*bend);
          g.quadraticCurveTo((f+.03)*len,d*.816+f*bend,(f+.136)*len,d+(f+.136)*bend);
          g.lineWidth=.543;g.strokeStyle='rgba(237,239,167,.44)';g.stroke()
        }
      }
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(len*.693,.648*bend,len*.976,bend);
      g.strokeStyle='rgba(242,246,161,.57)';g.lineWidth=1.147;g.stroke();
      g.restore()
   }
   for(let i=0;i<4;i++){
      g.save();g.translate((i%2)*512,Math.floor(i/2)*512);
      g.beginPath();g.rect(3,3,506,506);g.clip();g.lineCap='round';
      let X=258,Y=498,k=0;
      const c=[[151,188,87],[114,171,83],[166,197,99],[127,172,66]][i];
      function twig(x,y,a,d,level){
        const b=a+r(-.33,.33),p=t=>{
          const h=L(a,b,t);return [x+cos(h)*t*d,y+sin(h)*t*d]
        };
        g.beginPath();g.moveTo(x,y);for(let j=1;j<=12;j++)g.lineTo(...p(j/12));
        g.lineWidth=level===0?7:level===1?3.89:1.5;g.strokeStyle=['#756542','#928947','#ac994c'][level];g.stroke();
        let count=level===0?6:5;
        for(let j=0;j<count;j++){
          for(let side of [-1,1]){
            let t=(j+.8+r(-.09,.079))/count,[X,Y]=p(t),angle=L(a,b,t)+side*r(.56,1.357);
            const l=d*(1.097-.526*t)*r(.385,.541);
            if(level===0)twig(X,Y,angle,l,1);
            else {
               const size=r(40,73)*(1.136-.386*t)*(i===2?1.07:1);
               blade(X,Y,angle,size,size*r(.267,.481),r(.8,1.066)*(1.173-Y*.00058),c);
               k++
            }
          }
        }
        const [u,v]=p(1.001);blade(u,v,b,r(53,76),r(16,26),1.088,c)
      }
      twig(X,Y,-PI*.5+r(-.089,.087),392,0);
      for(let side of [-1,1])twig(X,Y-58,-PI*.5+side*.751,189,1);
      g.restore()
   }
 },'坡地林 · 叶序与侧脉');
 sprays.anisotropy=min(6,ren.capabilities.getMaxAnisotropy());
 // Thickness varies continuously through bifurcations. Rings share an
 // interpolated normal so the collar develops into the root buttresses.
 function branch(g,points,radii,count,seed,colour){
    let before=null,side=unit(seed*.51),uLength=0;
    for(let [j,p] of points.entries()){
      const a=points[max(0,j-1)],b=points[min(points.length-1,j+1)];
      const tangent=b.clone().sub(a).normalize();
      let v=new V().crossVectors(tangent,side).normalize();
      if(v.lengthSq()<.01)v=new V(0,0,1);
      side=new V().crossVectors(v,tangent).normalize();
      let idx=g.p.length/3,slope=(radii[max(0,j-1)]-radii[min(radii.length-1,j+1)])/max(.016,b.distanceTo(a));
      if(j)uLength+=points[j-1].distanceTo(p);
      for(let k=0;k<=count;k++){
         let t=k*TAU/count,mod=1+.076*sin(t*5+.131*seed+uLength*4.321)+.046*cos(t*3+seed);
         let out=project(side,cos(t)).addScaledVector(v,sin(t)),x=p.clone().addScaledVector(out,radii[j]*mod);
         let normal=out.clone().addScaledVector(tangent,clamp(slope,-.71,.75)).normalize();
         let tint=colour.clone().multiplyScalar((.844+.793*(mod-1))*(.72+.31*S(0,.17,p.y)+.12*S(.3,1,p.y)));
         g.vertex(x,normal,tint,k/count*max(.293,radii[0]*28),uLength*4.47+.175*seed);
         if(j&&k){
            const l=idx+k,h=before+k;g.ix.push(h-1,h,l-1,h,l,l-1)
         }
      }
      before=idx
    }
 }
 // position is the base of a shoot. Its midrib grows away from the actual
 // branch end. The tip droops under its own weight, with folded halves.
 function spray(g,origin,direction,left,s,shade,kind,form=2,width=1){
    const df=direction.clone().normalize(),side=left.clone().normalize();
    const outward=origin.clone();outward.y-=.558;outward.normalize();
    const normal=project(outward,.66).addScaledVector(df,.17);
    normal.y+=.589;normal.normalize();
    const u=(kind%2)*.5,v=(kind<2?.5:0);
    const start=g.p.length/3;
    const extension=project(df,s);
    const index=shade.clone();
    for(let j=0;j<=form;j++){
       let t=j/form;
       let c=origin.clone().addScaledVector(extension,t);c.y-=t*t*s*.192;
       const b=(.38+.118*sin(PI*t))*s*width;
       for(let sign of [-1,1]){
          const q=c.clone().addScaledVector(side,sign*b);
          q.y+=sin(PI*t)*.091*s;
          const bend=normal.clone().addScaledVector(side,.494*sign).addScaledVector(df,.319*t).normalize();
          const brightness=(.713+.423*t)*(.938+sign*.063);
          g.vertex(q,bend,index.clone().multiplyScalar(brightness),u+(sign<0?.004:.496),v+.006+.488*t)
       }
       if(j){
          const i=start+j*2;
          g.ix.push(i-2,i-1,i,i,i-1,i+1)
       }
    }
 }
 const bark=phong('苦楝与山榕 · 纵裂树皮',0xffffff,14,0x24211e,{vertexColors:true});
 bark.userData.islandLight=true;
 bark.customProgramCacheKey=()=>'livingBark10';
 bark.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{woodskin10:{value:islandTextures.bark},woodskinNormal10:{value:islandTextures.barkN},moss10:{value:lut}});
    sh.vertexShader='varying vec3 vTrunk10;varying vec2 wooduv10;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       vTrunk10=(instanceMatrix*vec4(position,1.)).xyz;wooduv10=uv;`);
    sh.fragmentShader=`uniform sampler2D woodskin10,woodskinNormal10,moss10;
       varying vec3 vTrunk10; varying vec2 wooduv10;
       `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 barkuv10=wooduv10*vec2(1.62,1.11);
       vec3 m10=texture2D(moss10,vTrunk10.xy*.141+vTrunk10.z*.27).rgb;
       vec3 grain10=texture2D(woodskin10,barkuv10+(m10.xy-.5)*.04).rgb;
       vec3 collar10=mix(vec3(1.),vec3(.719,.887,.591),smoothstep(.55,.734,m10.r+.309*(m10.b-.5)));
       diffuseColor.rgb*=clamp(grain10*5.15+.419,.23,2.12)*collar10;
       `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       vec2 barkN10=texture2D(woodskinNormal10,barkuv10).rg*2.-1.;
       normal=normalize(normal+vec3(barkN10*.377,0.));
       `)
 };
 const leaf=phong('林梢透光 · 海风',0xffffff,14,0x1b2512,{vertexColors:true,map:sprays,alphaTest:.303});
 leaf.userData.islandLight=true;
 leaf.customProgramCacheKey=()=>'compoundLeaf10';
 leaf.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{breeze10:waveTime,leafSun10:solar9,leafNight10:midnight9,leafGranule10:{value:lut}});
    const v='varying vec3 bladeP10;varying float scatterLeaf10;\n';
    sh.vertexShader=v+'uniform float breeze10;uniform vec3 leafSun10;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      bladeP10=(instanceMatrix*vec4(position,1.)).xyz;
      float x=bladeP10.x*.201+bladeP10.z*.143;
      float t=breeze10*.724;
      float wave=.39*sin(t*1.35+x)+.37*sin(t*1.76+bladeP10.z*.485)+.24*sin(t*2.111+bladeP10.x*.363);
      vec3 d=normalize(mat3(instanceMatrix)*normal);
      float w=smoothstep(.013,.87,position.y)*.0161;
      transformed.x+=w*(wave+.281*sin(t*4.267+bladeP10.z*2.036+bladeP10.x*2.619));
      transformed.z+=w*.573*sin(t*1.923+x);
      transformed.y+=.383*w*sin(t*3.+x+position.x*14.);
      scatterLeaf10=clamp(.264+.596*d.y+.282*dot(d,leafSun10),0.,1.);`);
    sh.fragmentShader=v+'uniform sampler2D leafGranule10;uniform float leafNight10;uniform vec3 leafSun10;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 stamp10=(bladeP10.xz+bladeP10.y*vec2(.346,.958));
       vec3 wet10=texture2D(leafGranule10,stamp10*.719).rgb;
       float sunHole10=texture2D(leafGranule10,stamp10*.178).g;
       diffuseColor.rgb*=vec3(.842,.961,1.015)*(.54+.68*wet10.g+.41*sunHole10);
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       normal=normalize(normal*faceDirection+vec3((wet10.rg-.53)*.256,.02));
    `).replace('#include <opaque_fragment>',`
       float amount10=max(0.,dot(normalize(bladeP10-cameraPosition),leafSun10));
       vec3 lacquer10=diffuseColor.rgb*(.162+.294*scatterLeaf10);
       outgoingLight+=lacquer10*vec3(1.04,1.09,.837)*(.51+.356*sunHole10+1.316*pow(amount10,4.))*(1.-.929*leafNight10);
       outgoingLight*=.771+.25*scatterLeaf10;
       #include <opaque_fragment>`)
 };


 // Four habits visible throughout the island. Density, height, inclination,
 // fork spacing and wind direction vary independently of total tree height.
 const forms=[
   {name:'海滨雨树',radius:.477,spin:1.18,limbs:11,crown:.635,fork:.319,dome:.314,lean:.037},
   {name:'大叶榕',radius:.381,spin:.73,limbs:12,crown:.587,fork:.241,dome:.363,lean:-.048},
   {name:'山杜英',radius:.329,spin:1.45,limbs:10,crown:.461,fork:.374,dome:.503,lean:.025},
   {name:'黄槿',radius:.429,spin:1.02,limbs:9,crown:.535,fork:.283,dome:.378,lean:.081}
 ];
 function skeleton(o,n){
   const r=stream(21172+n*0x173122);
   const near=buffers(),mid=buffers(),wood=buffers(),timber=buffers(),tips=[],segments=[],aerialRoots=[];
   const shape=(pts,rads,d,c='#736751',prune=0)=>{
      branch(wood,pts,rads,d,r(1,93),color(c,r(.628,1.056)));
      if(!prune){
         const picked=pts.length>3?[0,Math.floor(pts.length*.586),pts.length-1]:[0,pts.length-1];
         branch(timber,picked.map(i=>pts[i]),picked.map(i=>rads[i]*1.063),d>9?6:4,r(0,16),color(c,.812))
      }
      segments.push([pts,rads])
   };
   const base=new V(o.lean*.14,-.232,0),foot=new V(0,.012,0),
    split=new V(o.lean*.26,o.fork,-.018),top=new V(o.lean*1.36,.852,.058);
   shape([base,foot,new V(.008,.068,.003),new V(o.lean*.27,.166,-.008),split,blend(split,top,.277),
    new V(o.lean*.95,.734,.027),top],[.056,.047,.037,.027,.021,.017,.011,.004],13);
   for(let i=0;i<8;i++){
      let a=i*TAU/8+r(-.209,.215),d=r(.095,.161);
      let p=translate(foot,a,.014,r(.068,.188));
      let q=translate(foot,a,d*.468,.002),e=translate(foot,a+.135,d,-r(.052,.124));
      shape([p,translate(p,a+.159,.028,-p.y*.65),q,e],[.0151,.021,.015,.005],6,'#6c5843',1)
   }
   for(let j=0;j<o.limbs;j++){
      let a=2.39996*j+o.spin+r(-.485,.348);
      const tier=(j+.44)/o.limbs;
      const radius=o.radius*(.49+.511*sqrt(max(.0,1-pow(tier,1.6))))*r(.723,1.056);
      const p=j===0?split:blend(split,top,tier*.733);
      const rise=max(.116,o.crown+pow(tier,.85)*o.dome-p.y+r(-.073,.065));
      const elbow=translate(p,a+.16,radius*.352,rise*.542);
      const tip=translate(p,a,radius*.861,rise*.809);
      const w=r(.008,.016)*(1.23-.437*tier);
      const heart=translate(p,a+.297,radius*.118,rise*.266);
      const q=translate(p,a-.071,radius*.714,rise*.671);
      shape([p,heart,elbow,q,tip],[w,w*.907,w*.734,w*.435,w*.212],7);
      if(n===1&&j%3===0){
         const end=translate(q,a+.24,.036,-q.y-.082);
         const arr=[q,blend(q,end,.37),blend(q,end,.73),end];
         arr[1].x-=.018;arr[2].z-=.006;
         const start=wood.ix.length;
         shape(arr,[.0032,.002,.002,.003],5,'#6e5733',1);
         aerialRoots.push([start,wood.ix.length])
      }
      for(let k=-1;k<=1;k++){
         const turn=a+k*r(.736,1.318)+r(-.16,.17);
         const start=k===0?q:blend(elbow,q,r(.124,.738));
         const branchEnd=translate(start,turn,r(.077,.131),r(.046,.143));
         const b=translate(blend(start,branchEnd,.529),turn-.84,.028,.011);
         shape([start,b,branchEnd],[.0064,.0036,.001],4,'#736647',1);
         const tint=color(['#b6c09a','#c5d5b5','#b5d1a1','#d2cc98'][n],r(.761,1.083)*(.715+.437*tier));
         const kind=Math.floor(r(0,4));
         const angle=turn+.104;
         const radius=r(.119,.163)*(n===0?1.16:1);
         tips.push({p:branchEnd.clone(),a:angle,r:radius,kind,tint:tint.clone()});
         // The broad spray survives into the middle LOD and links the
         // small split shoots. It is fixed at the actual end of the branch.
         for(let l=0;l<4;l++){
            let az=angle+l*2.397,dy=l===0?.904:r(-.334,.92),u=unit(az,dy);
            const shade=tint.clone().multiplyScalar(1.079+r(-.148,.16));
            spray(mid,blend(start,branchEnd,.618),u,unit(az+PI*.5,.183),radius*r(1.12,1.664),shade,(kind+l)%4,1,1.413)
         }
         for(let l=0;l<13;l++){
            let az=turn+l*2.398+r(-.413,.314),vertical=r(-.67,1.037);
            const u=unit(az,vertical),s=unit(az+PI*.5,r(-.493,.696));
            const q=blend(start,branchEnd,r(.317,1.132));
            const size=radius*r(.491,1.269),sc=tint.clone().multiplyScalar(r(.898,1.219));
            spray(near,q,u,s,size,sc,(kind+l)%4,2,l%3===1?1.462:1.071);
            if(l%3===0){
               const f=translate(q,az,.54*size,vertical*size*.574);
               spray(near,f,unit(az+r(-.872,.453),.362),unit(az-1.45,.32),size*.714,sc,kind,1,1.166);
               const d=translate(q,az,.901*size,vertical*size*.747-.02);
               shape([q,d],[.00173,.00057],3,'#786737',1)
            }
         }
      }
   }
   const g=[near,wood,mid,timber].map((g,i)=>g.finish(o.name+[' · 新枝',' · 树皮',' · 外枝',' · 分杈'][i]));
   // Forest banyans keep their long aerial roots. Only the copies
   // grown in a street grate prune these index ranges.
   if(aerialRoots.length)g[1].userData.aerialRoots=aerialRoots;
   return {name:o.name,near:g[0],wood:g[1],mid:g[2],timber:g[3],segments,tips}
 }
 const bodies=forms.map(skeleton);
 // The full buttress roots stay on forest trees. Urban grates and raised
 // planters share a pruned copy at each of the two bark detail levels.
 const pots=new WeakMap();
 function streetStem(original,limitRadius=.0241){
    const g=original.clone(),p=g.attributes.position;
    if(original.userData.aerialRoots){
       const trimmed=Array.from(original.index.array);
       for(const [a,b] of original.userData.aerialRoots.slice().reverse())trimmed.splice(a,b-a);
       g.setIndex(trimmed)
    }
    for(let j=0;j<p.count;j++){
       const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
       if(y>=.201)continue;
       const r=hypot(x,z);
       if(r<.00001)continue;
       const limit=limitRadius*Math.tanh(r/limitRadius);
       const weight=1-S(.019,.201,y),f=1-weight*(1-limit/r);
       p.setXYZ(j,x*f,y,z*f)
    }
    g.computeBoundingSphere();g.computeBoundingBox();return g
 }

 function rimStem(source){
    if(!pots.has(source))pots.set(source,streetStem(source,.046));
    return pots.get(source)
 }
 // Crown and bole share the same instance and draw. The second quad has
 // zero extent in position.xy so palm materials sharing the plane ignore
 // it. Its UVs expand in world space only for a broadleaf. A pitched camera
 // can no longer lift a painted buttress off a hillside or bury the crown.
 const directions=[0,.576,1.079,PI*.5];
 const silhouette=R8.canvasTexture(2048,2048,g=>{
    const tex=sprays.image;
    // Two azimuths by four view elevations in the original atlas budget.
    // Full-width cells retain small branch splits across a skyline.
    for(let j=0;j<4;j++)for(let turn=0;turn<2;turn++)for(let k=0;k<4;k++){
       const row=2*j+turn,angle=directions[k],{tips,segments}=bodies[j];
       const phase=turn*1.734+.183*j,s=sin(phase),c=cos(phase),a=sin(angle),b=cos(angle);
       const project=p=>[256+351*(p.x*c-p.z*s),256-351*((p.y-.515)*b-(p.z*c+p.x*s)*a)];
       g.save();g.translate(k*512,row*256);g.scale(1,.5);
       g.beginPath();g.rect(4,5,504,502);g.clip();g.lineCap='round';
       if(k!==3)for(let [pts,radii] of segments){
          for(let i=1;i<pts.length;i++){
             if(pts[i-1].y<.203||pts[i].y<.214)continue;
             g.strokeStyle=pts[i].y>.46?'#897558':'#a49472';
             g.beginPath();g.moveTo(...project(pts[i-1]));g.lineTo(...project(pts[i]));
             g.lineWidth=clamp((radii[i-1]+radii[i])*237,.734,8.878);
             g.stroke()
          }
       }
       const depth=p=>b*(p.z*c+p.x*s)+p.y*a;
       const order=tips.map((m,i)=>({m,i,z:depth(m.p)})).sort((a,b)=>a.z-b.z);
       for(let {m,i,z} of order){
          const r=stream(47123+j*881+i*397);
          const [x,y]=project(m.p),q=r(0,1);
          const size=m.r*(442+145*q)*(j===0?1.024:.965);
          // Unequal fans follow the end of an actual branch. Distinct
          // crowns retain patches of sky instead of becoming solid orbs.
          const n=q<.26?6:q<.79?9:12;
          for(let l=0;l<n;l++){
             const dir=m.a+phase+l*2.401+r(-.628,.561),d=size*r(.481,1.092);
             g.save();g.globalAlpha=clamp(.576+.387*m.p.y+.038*z+r(-.126,.086),.511,1);
             g.translate(x,y);g.rotate(dir);
             g.drawImage(tex,(m.kind%2)*512,Math.floor(m.kind/2)*512,512,512,-d*.545,-d*.773,d*1.154,d*1.081);
             g.restore()
          }
       }
       const image=g.getImageData(k*512,row*256,512,256),px=image.data;
       for(let v=0;v<256;v++)for(let u=0;u<512;u++){
          const n=(v*512+u)*4;if(!px[n+3])continue;
          let light=.565+.562*(1-v/256)+.113*(u/512)+.329*(R8.noise(u*.023+28*j,v*.075)-.501);
          light+=.12*(R8.noise(u*.089+17*j,v*.164)-.514);
          let occ=0;
          for(let m of [3,7,14,22])if(v>m&&u>m)occ+=px[n-(512*m+m)*4+3]/1020;
          light*=1.14-.281*occ;
          px[n]*=.992*light;px[n+1]*=.946*light;px[n+2]*=1.094*light;
          if(px[n+3]>22)px[n+3]=min(255,px[n+3]*1.443)
       }
       g.putImageData(image,k*512,row*256);g.restore()
    }
 },'林带 · 枝间天光');
 const skyline=Array.from({length:4},(_,i)=>{
    const m=new T.MeshBasicMaterial({map:silhouette,alphaTest:.354,side:T.DoubleSide});
    m.name='山林远树 · '+forms[i].name;m.userData.islandLight=true;
    m.customProgramCacheKey=()=>'arbor-branch-10-'+i;
    m.onBeforeCompile=sh=>{
       Object.assign(sh.uniforms,{nightForest10:midnight9,dawnForest10:nightMix,sunForest10:solar9});
       sh.vertexShader='varying vec4 crown10;varying vec2 stem10;varying float airCrown10;uniform vec3 sunForest10;\n'+sh.vertexShader.replace('#include <project_vertex>',`
         vec3 root10=instanceMatrix[3].xyz;
         vec3 ratio10=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
         float seed10=fract(dot(root10.xz,vec2(.3719,.2571))+ratio10.y*.685);
         float spread10=fract(dot(root10.xz,vec2(-.45903,.12641)));
         float tall10=fract(dot(root10.xz,vec2(.1368,.4323)));
         float height10=ratio10.y*(.964+.071*tall10);
         float width10=mix(ratio10.x,ratio10.z,.263)*(.887+.182*spread10);
         vec3 centre10=root10+vec3(0.,height10*.515,0.);
         airCrown10=smoothstep(56.,188.,cameraPosition.y)*smoothstep(122.,584.,length(cameraPosition-centre10));
         vec3 toward10=normalize(cameraPosition-centre10);
         vec3 right10=normalize(vec3(toward10.z+.00001,0.,-toward10.x));
         vec3 up10=normalize(cross(toward10,right10));
         float pitched10=clamp(toward10.y,.0,.999);
         float angle10=asin(pitched10);
         float sector10=angle10<.576?angle10/.576:angle10<1.079?1.+(angle10-.576)/.503:2.+(angle10-1.079)/.4917963;
         float cell10=min(2.,floor(sector10));
         float blend10=smoothstep(.156,.826,sector10-cell10);
         float upper10=mix(height10,width10,pitched10*pitched10);
         vec3 corner10=(right10*(position.x*width10)+up10*(position.y*upper10))*1.459;
         float lean10=(seed10-.5)*.141;
         vec3 point10=centre10+corner10+right10*height10*lean10*(.48+position.y);
         float shade10=.803+.238*sunForest10.y+.376*dot(sunForest10,normalize(corner10+vec3(0.,height10*.236,0.)));
         float variant10=step(.493,tall10),rev10=step(.5,fract(4.*spread10));
         vec2 uvC10=vMapUv*.982+.009;
         uvC10.x=mix(uvC10.x,1.-uvC10.x,rev10);
         vMapUv=(uvC10+vec2(cell10,${7-2*i}.0-variant10))*vec2(.25,.125);
         crown10=vec4(shade10,blend10,.919+.163*seed10,.919+.143*tall10);
         stem10=vec2(-1.);
         if(position.x==0.&&position.y==0.){
            // Envelope of the physical trunk. The lower pair stays below
            // the actual ground contact even on a steep cut.
            float along10=uv.y;
            float rad10=mix(.0227,.0106,along10)*min(height10,width10*1.12);
            float u10=(uv.x*2.-1.)*rad10;
            float v10=mix(-.084,.494,along10);
            point10=root10+vec3(0.,v10*height10,0.)+right10*(u10+lean10*.475*height10*along10);
            stem10=vec2(uv.x,along10);
            crown10.x=dot(right10,sunForest10);
         }
         vec4 mvPosition=viewMatrix*vec4(point10,1.);
         gl_Position=projectionMatrix*mvPosition;
        `);
       sh.fragmentShader='uniform float dawnForest10,nightForest10;varying vec4 crown10;varying vec2 stem10;varying float airCrown10;\n'+sh.fragmentShader
       .replace('#include <map_fragment>',`
         if(stem10.y<0.){
            vec4 a10=texture2D(map,vMapUv);
            vec4 b10=texture2D(map,vMapUv+vec2(.25,.0));
            diffuseColor*=mix(a10,b10,crown10.y);
         }`)
       .replace('#include <color_fragment>',`#include <color_fragment>
         vec3 twilight10=mix(vec3(1.),vec3(.918,.739,.782),dawnForest10);
         if(stem10.y<0.){
            diffuseColor.rgb*=max(.532,crown10.x)*vec3(crown10.z,1.,crown10.w);
         }else{
            float shape10=1.-abs(2.*stem10.x-1.);
            float grain10=.035*sin(stem10.y*19.+stem10.x*37.);
            float light10=.66+.48*shape10+crown10.x*(stem10.x-.5)*.61+grain10;
            diffuseColor.rgb=mix(vec3(.137,.111,.076),vec3(.245,.182,.119),crown10.z*2.-1.43);
            diffuseColor.rgb*=light10*(1.-.351*stem10.y);
         }
         diffuseColor.rgb*=mix(twilight10,vec3(.16,.213,.36),nightForest10);
         // At grazing sun the sky lights the canopy from above.
         // The undersides take on the colours of the valley. A distant
         // crown should never look like a lit object on a shaded slope.
         float relief10=airCrown10*(1.-.78*nightForest10);
         vec3 valley10=diffuseColor.rgb*mix(vec3(.87,.855,.957),vec3(.642,.334,.683),dawnForest10);
         valley10+=mix(vec3(.003,.006,.007),vec3(.021,.008,.019),dawnForest10);
         diffuseColor.rgb=mix(diffuseColor.rgb,valley10,relief10);
       `)
    };
    return m
 });
 const proxy=new T.BufferGeometry();
 proxy.name='天际 · 贴地树干与树冠';
 proxy.setAttribute('position',new T.Float32BufferAttribute([
    -.5,.5,0,.5,.5,0,-.5,-.5,0,.5,-.5,0, 0,0,0,0,0,0,0,0,0,0,0,0
 ],3));
 proxy.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0],2));
 proxy.setIndex([0,2,1,2,3,1,4,6,5,6,7,5]);
 proxy.boundingSphere=new T.Sphere(new V(0,.59,0),1.174);

 function plant(emit,create,x,y,z,h,k,depth,angle,tint,shade,species,near=36,far=128,range=1111,inPot=false){
   const o=bodies[species];
   // The crown spread and bole are part of a single continuous mesh with
   // one pivot. All LOD switches therefore happen at the same distance.
   const spread=clamp((k/h)*2.507,.752,1.28);
   const season=R8.noise(x*.024,z*.028),sun=R8.noise(x*.078+371,z*.093);
   // Windward hedges, deep wet gullies and exposed new growth no longer
   // have one uniform tint when the view crosses a neighbourhood.
   const silver=clamp((season-.37)*1.74,0,1);
   const warm=clamp((sun-.72)*4.176,0,1);
   const newTone=new T.Color().setRGB(.703+.43*silver+.255*warm,.833+.224*silver,.883+.497*(1-silver)-.308*warm);
   tint=tint.clone().multiply(newTone).multiplyScalar(.688+.483*hash((x*474.73)|0,(z*269.44)|0));
   if(y>79)tint.lerp(color(0x6e9278,.713),.287*S(79,322,y));
   const tr=create(x,y,z,h*spread,h,h*spread*clamp(depth,.76,1.24),angle);
   emit(o.near,leaf,tr,tint,0,near,true);
   emit(inPot?rimStem(o.wood):o.wood,bark,tr,shade,0,near,true);
   emit(o.mid,leaf,tr,tint,near,far);
   emit(inPot?rimStem(o.timber):o.timber,bark,tr,shade,near,far);
   emit(proxy,skyline[species],tr,tint,far,range)
 }


 // A clump on a crag is made of spreading secondary shoots, with the
 // longest foliage falling below the rim. No opaque filler behind the leaves.
 function burr(id){
   const detail=buffers(),outline=buffers(),stubs=buffers();
   const r=stream(149356*id+71854);
   for(let i=0;i<12;i++){
     let a=i*2.4+r(-.405,.451),j=(i+.39)/12;
     let p=new V(0,-.621,0),elbow=translate(p,a,.208,.425);
     let end=translate(elbow,a+.161,.27*(1.-j)+.049,.228+j*.516+r(-.156,.124));
     const c=color('#978269',r(.621,.832));
     branch(stubs,[p,elbow,end],[.041,.021,.01],4,r(.14,5.8),c);
     for(let l=0;l<8;l++){
        const q=blend(elbow,end,l===0?.497:r(.27,1.02));
        const b=a+r(-1.347,1.362),dir=unit(b,r(-.91,.968)+j*.496);
        const left=unit(b+1.571,r(-.425,.58));
        const len=r(.581,.967),col=color(j>.74?'#c9d397':'#a0c791',r(.695,1.081)*(.676+.47*j));
        spray(detail,q,dir,left,len,col,(i+id+l)%4,2,1.19);
        if(l<2)spray(outline,q,dir,left,len*1.398,col,(i+id+l)%4,1,1.264)
     }
   }
   return {near:detail.finish('山野 · 小叶'),mid:outline.finish('越岭林冠'),base:stubs.finish('山野 · 小枝')}
 }
 const crag=[0,1,2].map(burr);
 function clump(emit,matrix,shade,variant,range=167,close=27,stems=false){
    const q=crag[variant%3],h=matrix.elements[5];
    emit(q.near,leaf,matrix,shade,0,close,h>1.16);
    emit(q.mid,leaf,matrix,shade,close,range,false);
    if(stems)emit(q.base,bark,matrix,0xe3c699,0,close,false)
 }
 function frame10(x,y,z,w,h,d,a){return new T.Matrix4().makeRotationY(a).scale(new V(w,h,d)).setPosition(x,y,z)}



 // The root collar samples exactly the same two triangles as the walking
 // surface. The buried stem continues below that contact, even on a bank.
 function alignRoots(heights,x0,z0,width,rows,cell){
   const raw=new Uint8Array(4*heights.length);
   for(let i=0;i<heights.length;i++){
     const n=clamp(Math.round((heights[i]+5)*128),0,65535);
     raw[i*4]=n>>8;raw[i*4+1]=n&255;raw[i*4+3]=255
   }
   const tex=new T.DataTexture(raw,width,rows,T.RGBAFormat);
   tex.magFilter=tex.minFilter=T.NearestFilter;tex.needsUpdate=true;
   const old=bark.onBeforeCompile;
   bark.customProgramCacheKey=()=>'arbor-root-fitted-10';
   bark.onBeforeCompile=sh=>{
      old(sh);
      sh.uniforms.bedrock10={value:tex};
      sh.uniforms.plot10={value:new T.Vector4(x0,z0,width,rows)};
      sh.uniforms.spacing10={value:cell};
      sh.vertexShader=`
       uniform sampler2D bedrock10;
       uniform vec4 plot10;
       uniform float spacing10;
       float heightAt10(vec2 p){
          vec2 bytes10=texture2D(bedrock10,(p+.5)/plot10.zw).rg;
          return dot(bytes10,vec2(510.,1.9921875))-5.;
       }
       float terrain10(vec2 uv){
          vec2 p=(uv-plot10.xy)/spacing10,cell=floor(p),t=fract(p);
          float base=heightAt10(cell),opp=heightAt10(cell+1.);
          float third=heightAt10(cell+(t.x>t.y?vec2(1.,0.):vec2(0.,1.)));
          return base*(1.-max(t.x,t.y))+third*abs(t.x-t.y)+opp*min(t.x,t.y);
       }
       `+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          vec3 origin10=instanceMatrix[3].xyz;
          float scale10=length(instanceMatrix[1].xyz);
          if(position.y<.227&&scale10>2.711&&origin10.y>3.23&&origin10.x< -159.&&origin10.z< -83.){
            vec3 point10=(instanceMatrix*vec4(position,1.)).xyz;
            float bottom10=terrain10(origin10.xz);
            if(abs(origin10.y-bottom10)<.371){
               float dif10=terrain10(point10.xz)-bottom10;
               float collar10=1.-smoothstep(-.013,.193,position.y);
               transformed.y+=clamp(dif10/scale10,-.312,.228)*collar10;
            }
          }
       `)
   }
   // Standard depth passes do not apply the final slope adjustment. Its
   // only visible shadow divergence lies inside this soft contact area.
 }

 return {bodies,leaf,bark,sprays,plant,streetStem,rimStem,skyline,silhouette,proxy,alignRoots,frame:frame10,clump,crag}
})();
