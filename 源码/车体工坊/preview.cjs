'use strict';
// Only a parked T3 inside a lighting rig. No services, network or animation loop.
const {program,src,get}=require('./probe.cjs'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(src,'光照工具')]}));
const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[3]||path.join(__dirname,'work'));
fs.mkdirSync(out,{recursive:true});
const entry=path.resolve(process.argv[2]||path.join(root,'shuttle10.js'));
const shader=get('scene'),first=shader.indexOf('T.ShaderChunk.colorspace_fragment='),shoulder=shader.slice(first,shader.indexOf(String.fromCharCode(96)+';',first)+2);
const width=Number(process.env.W||880),height=Math.round(width*9/16);
const pictures={
   west:[[479.1,3.301,-451.947],[.013775770258778255,.9567956948232148,.04596149720439607,-.28677476753764314],62],
   back:[[-2.82,1.57,-5.58],[0,1.24,-.18],45],front:[[3.54,1.49,5.38],[0,1.25,.06],42],
   side:[[-6.8,1.19,-.15],[0,1.20,-.06],32],open:[[3.15,1.158,-.48],[.1,.968,.12],56],
   head:[[1.64,.952,3.12],[.48,.82,1.868],40],lamp:[[-1.43,.764,-3.024],[-.462,.75,-1.883],42],
   rider:[[-.412,1.803,.037],[0,1.6,2.11],71],wheel:[[-2.71,.49,.71],[-.917,.405,1.241],43],
   rearNight:[[-2.81,1.52,-5.64],[0,1.24,-.18],45,1,true],
   faceNight:[[3.54,1.49,5.38],[0,1.25,.06],42,1,true],
   mid:[[-2.94,1.57,-5.58],[0,1.24,-.18],45,0,false,58],
   far:[[-2.94,1.57,-5.58],[0,1.24,-.18],45,0,false,148],
   distance:[[-44,1.9,-69],[0,1.2,0],29],distant:[[-112,4.8,-137],[0,1.2,0],14],
   level:[[-7.21,3.18,-3.27],[0,1.21,0],33],label:[[.07,2.16,-3.488],[.01,2.11,-1.98],40],
   face:[[-.1,1.256,6.79],[0,1.21,.2],31],tail:[[.04,1.256,-6.79],[0,1.21,-.2],31]
};
const selection=process.argv.slice(4);
const source=program(entry,true,true);
const html='<!doctype html><meta charset=utf-8><style>body{margin:0}</style><script>'+get('three.min')+'</script><script>const T=THREE;'+shoulder+
 '\nwindow.run46=(()=>{'+source+'})();</script>';
const tmp=path.join(out,'局部.html');
(async()=>{
 const errors=[];let browser;
 try{
   fs.writeFileSync(tmp,html);
   browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:[
       '--disable-background-networking','--disable-sync','--disable-extensions','--no-first-run','--disable-component-update','--disable-default-apps',
       '--disable-breakpad','--disable-crash-reporter','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--renderer-process-limit=1'
   ]});
   const page=await browser.newPage({viewport:{width,height},offline:true});
   page.on('pageerror',e=>errors.push(String(e.stack)));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await page.goto(require('node:url').pathToFileURL(tmp).href);
   await page.evaluate(({width,height})=>{
      const {scene,cam,root,line,car,nightMix,game,state,see}=window.run46;
      const ren=window.ren46=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
      ren.setSize(width,height);document.body.appendChild(ren.domElement);cam.aspect=width/height;
      ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
      scene.background=new T.Color(0xbcd5dc);scene.fog=new T.FogExp2(0xd7eee9,.0008);
      const hemi=new T.HemisphereLight(0xfffbf3,0xbaced1,1.88),sun=new T.DirectionalLight(0xfff1d5,2.46);
      sun.castShadow=true;sun.shadow.mapSize.set(768,768);sun.shadow.normalBias=.012;sun.shadow.bias=-.00036;
      Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:36});sun.shadow.camera.updateProjectionMatrix();
      scene.add(hemi,sun,sun.target);
      car.age=215.8157;car.q=line.sample(car.age);car.p=line.pose(car.q.d);game.sim(1,0);
      const p=new T.Vector3(car.p.x,car.p.y,car.p.z);sun.target.position.copy(p);
      const pad=new T.Mesh(new T.PlaneGeometry(1800,1800),new T.MeshPhongMaterial({color:0x8e9797,shininess:4}));
      pad.rotation.x=-Math.PI*.5;pad.position.copy(p);pad.receiveShadow=true;scene.add(pad);
      window.render46=(code,[eye,target,fov,dark=0,brake=false,lod=0])=>{
         const c=cam.position;
         c.fromArray(eye);
         if(target.length===4)cam.quaternion.fromArray(target);
         else{c.add(p);cam.lookAt(new T.Vector3(...target).add(p))}
         cam.fov=fov;cam.updateProjectionMatrix();
         car.brake=brake;nightMix.value=dark;
         const sunDelta=target[2]<0?[-5.3,8.6,-7.3]:[6.8,9.3,3.19];
         sun.position.copy(p).add(new T.Vector3(...sunDelta));
         scene.background.setHex(dark?0x202e4d:0xbdd7e0);sun.intensity=dark?.248:2.32;hemi.intensity=dark?.517:1.88;
         const lens=c.toArray();
         if(lod)see([p.x+lod,1.7,p.z]);else see(lens);
         c.fromArray(lens);cam.updateMatrixWorld(true);
         for(const obj of root.children)if(obj!==car.g&&obj!==car.simple)obj.visible=false;
         let total=0,crew=0,draws=0;
         for(const g of [car.g,car.simple])g.traverseVisible(o=>{
            if(!o.isMesh)return;
            const cnt=Math.min(o.geometry.index?.count||o.geometry.attributes.position.count,o.geometry.drawRange.count)/3*(o.isInstancedMesh?o.count:1);
            if(o.userData.cabinActor)crew+=cnt;else{total+=cnt;draws++}
         });
         ren.render(scene,cam);
         return {img:ren.domElement.toDataURL('image/png').split(',')[1],near:car.g.visible,detail:car.detail.visible,counter:ren.info.render.calls,total,crew,draws}
      };
   },{width,height});
   const rows={};
   for(const code of selection.length?selection:Object.keys(pictures)){
      const {img,...measure}=await page.evaluate(([code,view])=>window.render46(code,view),[code,pictures[code]]);
      fs.writeFileSync(path.join(out,code+'.png'),Buffer.from(img,'base64'));rows[code]=measure;
      console.log(code,JSON.stringify(measure));
      if(errors.length)break
   }
   fs.writeFileSync(path.join(out,'局部统计.json'),JSON.stringify({width,height,rows,errors},null,2));
   if(errors.length)throw Error(errors.join('\n').slice(0,3200));
 }finally{if(browser)await browser.close();if(errors.length)console.error(errors.join('\n').slice(0,3000));if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
})().catch(e=>{console.error(e);process.exitCode=1});
