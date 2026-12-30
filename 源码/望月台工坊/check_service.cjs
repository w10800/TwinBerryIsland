'use strict';
// Strictly offline CPU review of the committed module. No game startup.
// Optional source root lets an isolated delivery read the original r160.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),here=__dirname;
const root=process.argv[2]?path.resolve(process.argv[2]):path.dirname(here);
const read=(p,f)=>fs.readFileSync(path.join(p,f),'utf8');
const moduleText=read(path.dirname(here),'moonDeck46.js'),T=require(path.join(root,'three.min.js')),V=T.Vector3;
const sha=s=>createHash('sha256').update(s).digest('hex');
const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return s.slice(i,j)};
const exact=moduleText.split('const teaForms47=')[1].split(';')[0],proof=JSON.parse(read(here,'service-proof.json'));
assert.equal(proof.payload,sha(exact));assert.equal(proof.master,sha(fs.readFileSync(path.join(here,'等月来信·双莓茶席.blend'))));
for(const f of ['table.inc','glaze.inc']){
 const t=read(here,f).replace('__TEA47__',exact);
 assert(moduleText.includes(t),'module out of date '+f)
}
const extract=between(moduleText,' function deckMaterial47()',' function install(');
const {abs,sin,cos,min,max,hypot,sqrt,PI}=Math;
const env={T,V,abs,sin,cos,min,max,hypot,pow:Math.pow,PI,nightMix:{value:0},midnight9:{value:0},duskMix:{value:new V(1,0,0)},skyMotion9:{value:new T.Vector4()},waveTime:{value:0},
 islandTextures:{skyDay:new T.Texture(),skyGlow:new T.Texture()}};
const bytes=between(read(root,'models.js'),'function islandBytes','function modelMap');
const make=(fallback=false)=>new Function(...Object.keys(env),bytes+'\n'+(fallback?extract.replace("typeof Uint8Array.fromBase64==='function'","false"):extract)+'\nreturn setting47')(...Object.values(env));
function fixture(fallback){
 const group=new T.Group(),v=make(fallback)(group,61.76);
 for(const k of [-1,1])v.add(k*5.713,.478,4.811);
 const set=(x,z=0,q=2,fov=64)=>v.update({position:new V(x-59,63.07,z+127.011),fov},q);
 set(0);const [mid,near]=group.children;
 assert.equal(mid.count,2);assert.equal(near.count,0);
 set(5.713,-1.598);assert.equal(near.count,1);assert.equal(mid.count,0);
 assert.equal(near.material,mid.material);
 const mat=near.material;
 assert(mat.isMeshStandardMaterial&&mat.normalMap&&mat.side===T.FrontSide);
 const shader=T.ShaderLib.standard,sh={vertexShader:shader.vertexShader,fragmentShader:shader.fragmentShader,uniforms:T.UniformsUtils.clone(shader.uniforms)};
 mat.onBeforeCompile(sh);
 for(const [k,v]of [['teaDusk47',env.nightMix],['teaDeep47',env.midnight9],['teaSpin47',env.skyMotion9]])assert.equal(sh.uniforms[k],v);
 assert(!/return\s+[^;{}]+\s*}/.test(sh.fragmentShader));
 assert(sh.vertexShader.includes('instanceMatrix*axis47'));
 assert(sh.fragmentShader.includes('material.specularColor=mix')&&sh.fragmentShader.includes('moonTea47'));
 function decode(o,tier){
   const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,t=g.attributes.tangent,s=g.attributes.service47;
   const meta=proof[tier],m=g.index.array;
   assert.equal(meta.vertices,p.count);assert.equal(meta.triangles,m.length/3);
   let minY=Infinity,maxY=-Infinity,maxRadius=0,minimum=Infinity,ortho=0,byteLength=0;
   const digest=createHash('sha256');
   for(const a of [g.index,...Object.values(g.attributes)]){
     assert(a.array.every(Number.isFinite));byteLength+=a.array.byteLength;
     digest.update(new Uint8Array(a.array.buffer,a.array.byteOffset,a.array.byteLength))
   }
   const tag=i=>s.array[4*i+3],a=new V(),b=a.clone(),c=a.clone();
   const counts={};
   for(let j=0;j<m.length;j+=3){
      const i=m[j],k=m[j+1],l=m[j+2];
      assert(i<p.count&&k<p.count&&l<p.count);
      assert(tag(i)===tag(k)&&tag(k)===tag(l));
      const id=tag(i);
      counts[id]=(counts[id]||0)+1;
      const det=(u.getX(k)-u.getX(i))*(u.getY(l)-u.getY(i))-(u.getX(l)-u.getX(i))*(u.getY(k)-u.getY(i));
      assert(Math.abs(det)>1e-10);
      a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,k);c.fromBufferAttribute(p,l);
      const area=b.sub(a).cross(c.sub(a)).length()*.5e6;
      minimum=min(minimum,area);assert(area>1e-5)
   }
   assert.deepEqual(counts,meta.byMat);
   for(let i=0;i<p.count;i++){
      a.fromBufferAttribute(n,i);b.fromBufferAttribute(t,i);
      assert(abs(a.length()-1)<.00004&&abs(b.length()-1)<.00004&&abs(t.getW(i))===1);
      ortho=max(ortho,abs(a.dot(b)));
      minY=min(minY,p.getY(i));maxY=max(maxY,p.getY(i));
      maxRadius=max(maxRadius,hypot(p.getX(i),p.getZ(i)));
      if(tag(i)===4)assert(s.getY(i)>.8);else assert.equal(s.getY(i),0);
      assert(s.getZ(i)>=.30&&s.getZ(i)<=1)
   }
   assert(minY===0&&maxY<.22&&maxRadius<.64&&ortho<.00004);
   return {vertices:p.count,triangles:m.length/3,minimumAreaMm2:minimum,maxRadius,ortho,byteLength,sha256:digest.digest('hex')}
 }
 const summary={near:decode(near,'near'),mid:decode(mid,'mid')};
 const mm=new T.Matrix4(),ids=[mid.geometry.uuid,near.geometry.uuid];
 let tests=0,changes=[];
 for(let q of [0,1,2])for(let k of [-1,1])for(let fov of [64,41,18,9.7]){
   for(const sign of [-1,1]){
     let last=-1,transitions=0;
     for(let i=0;i<=120;i++){
       const z=sign<0?12-i/10:i/10;
       set(k*5.713,-z,q,fov);tests++;
       assert.equal(ids[0],mid.geometry.uuid);assert.equal(ids[1],near.geometry.uuid);
       const expected=.61**2+(.354-z)**2<(9.552*[.719,.886,1][q])**2;
       assert.equal(near.count+mid.count,+expected);
       const tier=near.count?1:mid.count?0:-1;
       if(last!==tier){last=tier;transitions++}
       if(tier>=0){
         const current=tier===1?near:mid;current.getMatrixAt(0,mm);
         assert(abs(mm.elements[12]-5.713*k)<1e-6&&abs(mm.elements[13]-.478)<1e-6&&abs(mm.elements[14]-4.811)<1e-6)
       }
     }
     assert(transitions<=3);changes.push(transitions)
   }
 }
 summary.steps=tests;summary.maxTransitionsWithExit=max(...changes);
 return {summary,near,mid}
}
const main=fixture(false),legacy=fixture(true);
assert.deepEqual(main.summary,legacy.summary);
// CPU silhouette test in both directions at the real switching distance.
// Each triangle is rasterised to the same 1280 x 720 perspective grid.
function silhouette(g,view){
 const w=1280,h=720,buf=new Uint8Array(w*h),p=g.attributes.position,ix=g.index.array;
 const mat=new T.Matrix4().multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
 const pts=Array.from({length:p.count},(_,i)=>{
    const q=new V().fromBufferAttribute(p,i).applyMatrix4(mat);
    return [(1+q.x)*w/2,(1-q.y)*h/2]
 });
 for(let i=0;i<ix.length;i+=3){
    const [x,y]=pts[ix[i]],[a,b]=pts[ix[i+1]],[c,d]=pts[ix[i+2]];
    const l=max(0,Math.floor(min(x,a,c))),r=min(w-1,Math.ceil(max(x,a,c))),
         t=max(0,Math.floor(min(y,b,d))),u=min(h-1,Math.ceil(max(y,b,d)));
    const det=(a-x)*(d-y)-(b-y)*(c-x);if(abs(det)<1e-15)continue;
    for(let y0=t;y0<=u;y0++)for(let x0=l;x0<=r;x0++){
       const U=((x0+.5-x)*(d-y)-(y0+.5-y)*(c-x))/det,W=((y0+.5-y)*(a-x)-(x0+.5-x)*(b-y))/det;
       if(U>=0&&W>=0&&U+W<=1)buf[y0*w+x0]=1
    }
 }
 return buf
}
const masks=[];
for(const q of [0,1,2])for(const side of [-1,1]){
 const eye=new T.PerspectiveCamera(64,16/9,.08,100);
 const r=[1.28,2.73,3.72][q],y=.743,d=sqrt(r*r-y*y);
 eye.position.set(.42*side*d,.832,-sqrt(1-.42*.42)*d);eye.lookAt(0,.078,0);eye.updateMatrixWorld(true);
 const a=silhouette(main.near.geometry,eye),b=silhouette(main.mid.geometry,eye);
 let union=0,common=0;
 for(let j=0;j<a.length;j++){if(a[j]||b[j])union++;if(a[j]&&b[j])common++}
 const iou=common/union;assert(iou>.968);
 masks.push({q,side,common,union,iou})
}
console.log(JSON.stringify({module:sha(moduleText),...main.summary,masks},null,2))
