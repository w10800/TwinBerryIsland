// Rest-space portrait design. The eye pivot, lacrimal corners, teeth and
// jawline are measured separately for each cast. All coordinates are metres.
const FaceArt103=(()=>{
 const done=new WeakSet(),details=new WeakMap();
 const bell=(x,w)=>Math.exp(-((x/w)**2));
 const fade=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const settings=Object.fromEntries(Object.entries(artData103.heads).map(([k,d])=>[k,d.landmarks]));
 const feminine=type=>['red','guide','host'].includes(type);
 // The cut at the base of the neck crosses two draw calls. Rebuild
 // one smooth field in bind space before both shapes are skinned.
 const neckNormal=`
   float baseY103=smoothstep(1.363,1.448,position.y);
   vec2 radial103=position.xz-vec2(0.,chestZ103);
   float shoulder103=1.-smoothstep(1.388,1.456,position.y);
   float front103=smoothstep(-.025,.022,radial103.y);
   float tendon103=abs(position.x)-.015-.196*(position.y-1.394);
   vec3 n103=vec3(radial103.x*(.54+.58*baseY103),.004+.021*shoulder103,radial103.y);
   n103.x+=front103*sign(position.x)*.0037*sin(131.*tendon103);
   float joint103=smoothstep(1.366,1.397,position.y)*(1.-smoothstep(1.481,1.50,position.y));
   joint103*=1.-smoothstep(.068,.106,abs(position.x));
   objectNormal=normalize(mix(objectNormal,normalize(n103),joint103));
 `;
 const neckColor=`
 vec3 neckline103(vec3 pigment,vec3 p){
   float x=abs(p.x);
   float cord=x-.012-.215*(p.y-1.391);
   float fold=p.y-1.387-.255*x;
   float soft=exp(-pow(abs(cord)*83.,2.));
   float depth=exp(-pow(abs(fold-.009)*93.,2.));
   float bone=exp(-pow(abs(fold)*176.,2.));
   float light=(soft*.094-.109*depth+.127*bone)*smoothstep(-.013,.041,p.z);
   float throat=.975-.171*smoothstep(1.38,1.474,p.y)-.117*exp(-pow(abs(p.y-1.49)*29.,2.));
   return pigment*vec3(.988,.928,.938)*(throat+light);
 }
 `;
 function neckline(sh,type,garment){
   sh.uniforms.chestZ103={value:feminine(type)?-.005:.021};
   sh.vertexShader='uniform float chestZ103;\n'+sh.vertexShader.replace('#include <skinnormal_vertex>',
       'if('+(garment?'sewing>5.5':'position.y>1.365 && position.y<1.496 && abs(position.x)<.106')+'){'+neckNormal+'}\n#include <skinnormal_vertex>');
   sh.fragmentShader=neckColor+sh.fragmentShader
 }
 function delta(data,key,n){
   const [ids,shift]=data.keys[key],vertices=new Uint16Array(islandBytes(ids)),offsets=new Int16Array(islandBytes(shift));
   const a=new T.Float32BufferAttribute(new Float32Array(n*3),3);a.name=key;
   for(let i=0,j=0;i<vertices.length;i++,j+=3)
     a.setXYZ(vertices[i],offsets[j]/20000,offsets[j+1]/20000,offsets[j+2]/20000);
   return a
 }
 function shapes(type,g){
   // Append only after the hand keys, whose slots the vehicle rigs use.
   const keys=g.morphAttributes.position;
   if(keys.some(x=>x.name==='fullCheek'))return;
   for(const key of ['fullCheek','jawLine','profile'])keys.push(delta(artData103.heads[type],key,g.attributes.position.count));
   // Legacy neutral-uniform exports predate this optional hand key.
   const data=artData103.heads[type];
   if(data.keys.relaxHands)keys.push(delta(data,'relaxHands',g.attributes.position.count))
 }
 function model(type,geometry){
   if(done.has(geometry))return;
   done.add(geometry);
   const p=geometry.attributes.position,[ex,ey,ez]=casts[type].eyes[0],lip=settings[type][0];
   const data=artData103.heads[type];
   const coords=new Uint16Array(islandBytes(data.coords));
   const uv=new T.BufferAttribute(new Uint16Array(p.count*2),2,true);
   for(let j=0;j<coords.length;j+=6){
     const i=coords[j];
     p.setXYZ(i,coords[j+1]/29000-.8,coords[j+2]/29000-.2,coords[j+3]/29000-.8);
     uv.array[2*i]=coords[j+4];uv.array[2*i+1]=coords[j+5]
   }
   geometry.setAttribute('cosmetics103',uv);
   geometry.morphAttributes.position=['blink','smile','talk'].map(k=>delta(data,k,p.count));
   // Average normals across split UV seams while preserving sharp lids.
   const groups=new Map(),n=geometry.attributes.normal,original=new V(),end=new V();
   const saved=n.array.slice();
   geometry.computeVertexNormals();
   for(let i=0;i<p.count;i++){
     const y=p.getY(i);
     if(y<1.465){n.setXYZ(i,saved[i*3],saved[i*3+1],saved[i*3+2]);continue}
     const key=p.getX(i)+'/'+y+'/'+p.getZ(i);
     if(!groups.has(key))groups.set(key,[]);
     groups.get(key).push(i)
   }
   for(const ids of groups.values()){
      const i=ids[0],x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      original.set(0,0,0);
      for(const j of ids)original.add(end.fromBufferAttribute(n,j));
      if(original.lengthSq()<1e-10)original.fromArray(saved,3*i);
      original.normalize();
      const shape=fade(-.013,.012,z-ez)*fade(1.495,1.532,y);
      const fine=max(bell(y-lip,.012)*bell(x,.027),bell(y-ey,.009)*bell(abs(x)-ex,.02),
           bell(y-ey+.035,.025)*bell(x,.014));
      end.set(x*11.2,(y-ey+.019)*6.5,(z-ez+.071)*10).normalize();
      original.lerp(end,shape*(.592-.461*fine)).normalize();
      for(const j of ids)n.setXYZ(j,original.x,original.y,original.z)
   }
 }
 // Project brow strokes onto the sculpted forehead once per cast.
 // A feathered edge and finer individual hairs share one draw call.
 function brows(shell,type){
    if(details.has(shell))return details.get(shell);
    const eye=casts[type].eyes[0],girl=feminine(type),p=shell.attributes.position,ix=shell.index.array;
    const tri=[],[ex,ey,ez]=eye;
    for(let i=0;i<ix.length;i+=3){
       const a=ix[i],b=ix[i+1],c=ix[i+2];
       if(p.getY(a)<ey-.003||p.getY(a)>ey+.049||p.getZ(a)<ez-.055)continue;
       const x=p.getX(a),y=p.getY(a),z=p.getZ(a),u=p.getX(b)-x,v=p.getY(b)-y,m=p.getX(c)-x,n=p.getY(c)-y;
       const area=u*n-v*m;
       if(abs(area)<1e-11)continue;
       tri.push({x,y,z,u,v,m,n,d:p.getZ(b)-z,e:p.getZ(c)-z,area})
    }
    const surface=(a,b)=>{
       let h=ez-.04;
       for(const t of tri){
         const x=a-t.x,y=b-t.y,s=(x*t.n-y*t.m)/t.area,r=(y*t.u-x*t.v)/t.area;
         if(s<-.0001||r<-.0001||s+r>1.0001)continue;
         h=max(h,t.z+t.d*s+t.e*r)
       }
       return h
    };
    const pos=[],cols=[],index=[];
    const sweep=type==='blue'?.0043:type==='ranger'?.0056:type==='host'?.0054:.0037;
    for(const side of [-1,1]){
      const n=42;
      for(let i=0;i<=n;i++){
        const t=i/n,x=side*(.0118+t*(girl?.0447:.0461));
        const arch=sin(PI*t*.94)**.88;
        const y=ey+(girl?.0114:.0099)+sweep*t+arch*(girl?.0042:.0031)
           -(girl?.0049:.0032)*fade(.715,1,t)+.00045*side;
        const thickness=(girl?.00211:.00288)*(.57+.48*arch)*(.56+.44*fade(0,.067,t))*(1-pow(t,3.55))+.00008;
        const w=fade(0,.185,t)*(1-fade(.858,1,t));
        for(const s of [-1,-.74,-.2,.44,.76,1]){
           const Y=y+thickness*s+.0002*sin(17*i+s)*(.8-w*.7);
           const k=pos.length/3;
           pos.push(x,Y,surface(x,Y)+.00091);
           const intensity=.74+.17*sin(i*3.711+s*.32);
           cols.push(intensity,intensity*.91,intensity*.916,(.21+.76*w)*(1-abs(s)**4));
           if(i&&s!==-1)index.push(k-7,k-1,k,k,k-6,k-7)
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(cols,4));
    g.setIndex(index);g.computeVertexNormals();details.set(shell,g);return g
 }
 // Trace the upper lid of each source mesh in its native topology. The
 // eyeliner and the fine outer lashes inherit the exact same morphs as
 // those lid vertices. Mirror the half curve across the facial midline.
 const rims={
   red:[5267,5263,5260,5254,5202,5203,6330,6328,6326,5219,5221],
   host:[5267,5263,5260,5254,5202,5203,6330,6328,6326,5219,5221],
   guide:[5276,5264,5261,5255,5203,5204,6331,6329,6327,5220,5222],
   blue:[5166,5155,5151,5145,5093,5094,6217,6215,6213,5113,5112],
   ranger:[5165,5154,5150,5144,5092,5093,6216,6214,6212,5109,5113],
   coach:[5155,5152,5149,5143,5091,5092,6215,6213,6211,5109,5185]
 };
 const lines=new WeakMap();
 function liner(shell,type){
    if(lines.has(shell))return lines.get(shell);
    const p=shell.attributes.position,d=shell.morphAttributes.position,knots=rims[type];
    const girl=feminine(type),v=[],rgb=[],index=[],m=[[],[],[]];
    function mark(t,side,x,y,z,alpha){
       const k=min(Math.floor(t),knots.length-2),f=t-k,a=knots[k],b=knots[k+1];
       const value=(arr,q)=>arr.array[3*a+q]*(1-f)+arr.array[3*b+q]*f;
       const id=v.length/3;
       v.push((value(p,0)+x)*side,value(p,1)+y,value(p,2)+z);
       rgb.push(1,.93,.98,alpha);
       for(let j=0;j<3;j++)m[j].push(value(d[j],0)*side,value(d[j],1),value(d[j],2));
       return id
    }
    for(const s of [-1,1]){
       for(let n=0;n<=40;n++){
          const t=n*.25,q=t/10,thick=(girl?.00124:.00081)*sin(q*PI)**.567*(.61+.58*q);
          const kick=fade(7,10,t);
          const x=(girl?.0024:.00068)*kick,y=(girl?.00117:.00037)*kick,z=.00141-.0024*kick;
          const a=mark(t,s,x,y-.00021,z,.67+.274*sin(q*PI));
          mark(t,s,x,y+thick,z+.00039,.993);
          mark(t,s,x,y+thick+.00146,z+.00065,.02);
          if(n)for(let i=a;i<a+2;i++)index.push(i-3,i-2,i,i,i-2,i+1)
       }
       for(let j=0;j<(girl?13:5);j++){
          const u=j/(girl?13:5),t=4.32+5.1*u;
          const h=(girl?.0049:.0022)*(.725+.223*sin(j*2.368));
          const a=mark(t,s,0,.00015,.002,.935);
          mark(t+.24,s,0,.00024,.002,.764);
          mark(t+.45,s,.00243*u,h+.0012,.0043,.129);
          index.push(a,a+1,a+2)
       }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,4));
    g.setIndex(index);g.computeVertexNormals();
    g.morphTargetsRelative=true;
    g.morphAttributes.position=m.map((a,i)=>{const e=new T.Float32BufferAttribute(a,3);e.name=d[i].name;return e});
    lines.set(shell,g);return g
 }
 return {settings,model,shapes,brows,liner,neckline}
})();
