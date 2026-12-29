(()=>{
 'use strict';
 // Walk the two aisles and reach each empty chair with the usual movement
 // and interaction code. Starting positions are on the public lobby floor.
 const saved={...P},moment=state.time,eye=cam.clone(),peer=state.peer;
 const lobby=WindowSet103.audit(),gallery=WindowScreens103.audit();
 const report={checks:0,walk:0,legs:0,chairs:0,frames:0,prints:0,blocks:0,failed:[]};
 const check=(v,...data)=>{report.checks++;if(!v&&report.failed.length<34)report.failed.push(data);return !!v};
 const brief=()=>[P.x,P.y,P.z].map(q=>+q.toFixed(3));
 const obstruction=()=>[solidAtFoot(P.x,P.z,P.y,.28,1.77,false)||'-',...(walls.get(locKey(P.x,P.z))||[]).filter(b=>b.bottom<P.y+1.8&&b.top>P.y+.09&&hit(b,P.x,P.z,.38)).map(b=>[b.kind,b.x,b.z])];
 const stand=(x,z)=>place(355+x,-578+z,0,-.08,1.9);
 const stop=()=>{clearKeys();stopMotion()};
 function walk(x,z){
    const u=x+355,v=z-578,d=hypot(u-P.x,v-P.z);
    P.yaw=Math.atan2(u-P.x,P.z-v);P.pitch=-.136;
    keys.add('KeyW');let stuck=0;
    for(let i=0;i<120*(d/5+.94)&&hypot(P.x-u,P.z-v)>.055;i++){
       const a=P.x,b=P.z;seek(1/120);state.time+=1/120;report.walk++;
       if(solidAtFoot(P.x,P.z,P.y,.28,1.77,false)){check(false,'碰撞',x,z,brief(),obstruction());break}
       if(hypot(P.x-a,P.z-b)<.00001&&++stuck>7)break
    }
    stop();
    report.legs++;
    return check(hypot(P.x-u,P.z-v)<.131&&abs(1.9-P.y)<.071,'步行',x,z,brief(),obstruction())
 }
 try{
   state.peer=null;
   check(lobby.tables.length===6&&gallery.pieces.length===4,'座席及屏风');
   for(const [k,t] of Object.entries(lobby.decoded)){
     check(t.image?.width>0&&t.image?.height>0,'图谱缺失',k);
     if(k==='Day'||k==='Evening')check(t.mapping===T.CubeUVReflectionMapping&&t.colorSpace===T.SRGBColorSpace&&!t.userData.degraded&&t.image?.width===384&&t.image?.height===512,'环境投影',k)
   }
   check(lobby.satin.isMeshStandardMaterial&&lobby.satin.normalMap&&lobby.satin.roughnessMap===lobby.satin.aoMap,'座组材质');
   for(const key of ['chair','table','cup'])for(let t=0;t<3;t++){
      const geom=lobby.geometry(key,t);
      check(geom.attributes.uv&&geom.attributes.uv1&&geom.attributes.tangent&&geom.index.count>27,'纹理坐标或切线',key,t)
   }
   for(const item of gallery.pieces){
      const {wood,leaf,x,z,cx,cz,d,angle,key,textile}=item;
      check(wood.index.count>30000&&leaf.index.count>3300,'构件',key);
      check(abs(wood.boundingBox.min.y)<.0001&&d.y>1.89&&d.y<2.39,'落地及高度',key);
      check(item.feet.length===(textile.map?4:5),'铜座数量',key,item.feet.length);
      if(textile.map){
         const pic=textile.map.image;
         check(pic.width>=1200&&abs(pic.width/pic.height-2)<.03&&textile.map.colorSpace===T.SRGBColorSpace,'长绢',key);
         report.prints++
      }
      check(textile.side===T.DoubleSide,'双面绢屏',key);
      if(textile.map)check(!textile.transparent&&textile.depthWrite&&textile.opacity===1,'画绢衬纸遮挡',key);
      else check(textile.transparent&&!textile.depthWrite&&textile.opacity<.81&&textile.opacity>.6,'透纱屏风',key);
      for(let k of [-.421,-.216,0,.216,.421]){
         check(solidAtFoot(355+cx+k*d.x*cos(angle),-578+cz-k*d.x*sin(angle),1.9,.184,1.74,false),'屏风漏碰撞',key,k);
         report.blocks++
      }
   }
   for(const s of [-1,1]){
      for(const aisle of [15.51,21.062]){
         stand(s*aisle,12.94);
         walk(s*aisle,-6.5);walk(s*aisle,12.94)
      }
      for(const z of [-4.11,2.755,10.103])for(const side of [-1,1]){
        const x=18.133*s+side*1.234;
        const busy=s===1&&side===1&&z===2.755;
        const aisle=s*(s===side?21.062:15.51);
        stand(aisle,12.87);
        walk(aisle,z+.985);walk(x,z+.985);
        P.yaw=0;P.pitch=-.36;
        moveView(state.time,1);discover();
        const action=state.nearest?.label;
        const prompt=typeof action==='function'?action():action;
        if(busy){check(!prompt?.includes('落座'),'不能抢座',prompt);continue}
        if(!check(prompt?.includes('落座'),'入座提示',x,z,prompt,brief()))continue;
        const before={...P};interact();
        if(!check(Trips.active?.kind==='rest9','入座',x,z,prompt))continue;
        for(let j=0;j<16;j++){
           state.time+=.055;Trips.tick(.055);Trips.lens(state.time,.055);
           WindowSet103.update(cam,j%3,true);
           check(hypot(cam.position.x-x-355,cam.position.z-z+578)<.086,'坐席视角',x,z,...cam.position.toArray());
           report.frames++
        }
        interact();
        check(!Trips.active&&hypot(P.x-before.x,P.z-before.z)<.03&&!solidAtFoot(P.x,P.z,P.y,.31,1.753,false),'离座',x,z,brief());
        walk(aisle,z+.985);walk(aisle,12.87);report.chairs++
      }
   }
   check(report.prints===2&&report.chairs===11&&report.frames===176&&report.blocks===20,'覆盖不完整')
 }finally{
   stop();if(Trips.active)Trips.leave(true);
   state.time=moment;state.peer=peer;Object.assign(P,saved);
   cam.copy(eye);WindowSet103.update(cam,2,true)
 }
 return report
})()
